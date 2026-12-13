import { managedAuth } from './auth.mjs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash, createCipheriv, createDecipheriv, scrypt as derive, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { defaults, reply } from './engine.mjs'
import { whatsapp } from './whatsapp.mjs'

// libsignal may log session objects containing private keys.
for (const level of ['info', 'warn']) {
  const original = console[level].bind(console)
  console[level] = (message, ...args) => {
    if (['Closing session:', 'Opening session:', 'Removing old closed session:', 'Session already closed'].includes(message)) return
    original(message, ...args)
  }
}

const managed = managedAuth(process.env)
const directory = resolve(process.env.DATA_DIR || 'data')
const contact = (process.env.CONTACT_WHATSAPP || '').replace(/\D/g, '')
const secure = process.env.COOKIE_SECURE === 'true'
const digest = value => createHash('sha256').update(value).digest('hex')
const scrypt = promisify(derive)
const fail = (status, message) => Object.assign(new Error(message), { status })
mkdirSync(directory, { recursive: true, mode: 0o700 })
const keyFile = join(directory, 'master.key')
try { writeFileSync(keyFile, randomBytes(32), { mode: 0o600, flag: 'wx' }) }
catch (e) { if (e.code !== 'EEXIST') throw e }
const master = readFileSync(keyFile)
const db = new DatabaseSync(join(directory, 'app.sqlite'))
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer', access TEXT NOT NULL DEFAULT 'pending',
    settings TEXT NOT NULL, secret TEXT, enabled INTEGER NOT NULL DEFAULT 1, connect INTEGER NOT NULL DEFAULT 0,
    replies INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS reply_activity (
    id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reply_activity_account_time ON reply_activity(account_id, created_at);
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
  );
`)
const query = (sql, ...args) => db.prepare(sql).get(...args)
const run = (sql, ...args) => db.prepare(sql).run(...args)
const account = id => query('SELECT * FROM accounts WHERE id = ?', id)

function encrypt(value) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', master, iv)
  const data = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64')
}

function decrypt(value) {
  if (!value) return ''
  const blob = Buffer.from(value, 'base64')
  const decipher = createDecipheriv('aes-256-gcm', master, blob.subarray(0, 12))
  decipher.setAuthTag(blob.subarray(12, 28))
  return Buffer.concat([decipher.update(blob.subarray(28)), decipher.final()]).toString('utf8')
}

async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  return salt + ':' + (await scrypt(password, salt, 64)).toString('hex')
}

function clean(value, limit) {
  if (typeof value !== 'string' || value.length > limit) throw fail(400, 'Revisa los campos y sus límites de longitud.')
  return value.trim()
}

function registration(input) {
  const name = clean(input.name, 100)
  const email = clean(input.email, 254).toLowerCase()
  const password = input.password
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 10 || password.length > 128) {
    throw fail(400, 'Indica un nombre, un correo válido y una contraseña de 10 a 128 caracteres.')
  }
  return { email, name, password }
}

async function createAccount(input, role = 'customer') {
  const { email, name, password } = registration(input)
  const hash = await passwordHash(password)
  try {
    return account(run('INSERT INTO accounts (email,name,password,role,access,settings) VALUES (?,?,?,?,?,?)',
      email, name, hash, role, role === 'admin' ? 'active' : 'pending', JSON.stringify(defaults)).lastInsertRowid)
  } catch (e) {
    if (e.errcode === 2067) throw fail(409, 'Ya existe una cuenta con ese correo.')
    throw e
  }
}

if (!managed && !query("SELECT id FROM accounts WHERE role = 'admin'") && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  await createAccount({ name: 'Administración', email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }, 'admin')
}

db.exec(`CREATE TABLE IF NOT EXISTS managed_identities (
  provider TEXT NOT NULL, subject TEXT NOT NULL, account_id INTEGER NOT NULL UNIQUE REFERENCES accounts(id),
  PRIMARY KEY (provider, subject)
)`)

function matchManagedIdentity(user) {
  if (!user?.id || !user.email || !user.email_confirmed_at) throw fail(403, 'Confirma tu correo antes de iniciar sesión.')
  const email = user.email.toLowerCase()
  const linked = query('SELECT account_id FROM managed_identities WHERE provider=? AND subject=?', managed.namespace, user.id)
  if (linked) {
    const existing = account(linked.account_id)
    if (existing.role === 'admin' && (email !== managed.admin || existing.email !== email)) {
      throw fail(403, 'El correo de administración no coincide con la configuración.')
    }
    return existing
  }
  const existing = query('SELECT * FROM accounts WHERE email=?', email)
  if (existing && query('SELECT account_id FROM managed_identities WHERE account_id=?', existing.id)) {
    throw fail(409, 'Esta cuenta ya está vinculada a otra identidad. Contacta al administrador.')
  }
  if (existing?.role === 'admin' && email !== managed.admin) throw fail(403, 'Este correo ya no es el de administración configurado.')
  const role = email === managed.admin ? 'admin' : 'customer'
  const name = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim().slice(0, 100) : ''
  db.exec('BEGIN')
  try {
    const id = existing?.id ?? run('INSERT INTO accounts (email,name,password,role,access,settings) VALUES (?,?,?,?,?,?)',
      email, name || email, '', role, role === 'admin' ? 'active' : 'pending', JSON.stringify(defaults)).lastInsertRowid
    if (existing && role === 'admin') run("UPDATE accounts SET role='admin', access='active' WHERE id=?", id)
    run('INSERT INTO managed_identities VALUES (?,?,?)', managed.namespace, user.id, id)
    db.exec('COMMIT')
    return account(id)
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

const socket = whatsapp(db, encrypt, decrypt, async (id, message) => {
  const user = account(id)
  if (!user || user.access !== 'active' || !user.enabled) return ''
  const result = await reply(JSON.parse(user.settings), message, decrypt(user.secret))
  const current = account(id)
  return current.access === 'active' && current.enabled ? result.text : ''
}, id => {
  db.exec('BEGIN');
  try {
    run('UPDATE accounts SET replies = replies + 1 WHERE id = ?', id);
    run('INSERT INTO reply_activity(account_id, created_at) VALUES (?, ?)', id, Date.now());
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
})

for (const { id } of db.prepare("SELECT id FROM accounts WHERE access = 'active' AND connect = 1").all()) void socket.open(id)

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
].map(([path, [filename, type]]) => [path, { bytes: readFileSync(new URL('./public/' + filename, import.meta.url)), type }]))
const limits = new Map()
const cleanLimits = setInterval(() => {
  for (const [key, entry] of limits) if (entry.until < Date.now()) limits.delete(key)
  run('DELETE FROM sessions WHERE expires < ?', Date.now())
}, 60000)
cleanLimits.unref()

function limit(key, maximum, windowMs) {
  const now = Date.now()
  const entry = limits.get(key)
  if (entry && entry.until > now) {
    if (++entry.count > maximum) throw fail(429, 'Demasiados intentos. Vuelve a intentar en unos minutos.')
  } else limits.set(key, { count: 1, until: now + windowMs })
}

async function json(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw fail(415, 'Envía datos en JSON.')
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > 192000) throw fail(413, 'La solicitud excede el límite.')
    chunks.push(chunk)
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks))
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch { /* An invalid body uses the same response below. */ }
  throw fail(400, 'Datos inválidos.')
}

const cookie = (value, age) => `nx_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure ? '; Secure' : ''}`
const summary = user => ({ id: user.id, name: user.name, email: user.email, role: user.role, access: user.access })

function settingsFrom(input) {
  if (!['scripts', 'ai'].includes(input.mode) || !['compatible', 'anthropic', 'gemini', 'custom'].includes(input.provider) || !Array.isArray(input.rules) || input.rules.length > 40) {
    throw fail(400, 'Revisa el modo, el proveedor y el límite de 40 reglas.')
  }
  const rules = input.rules.map(rule => {
    const question = clean(rule?.question, 300)
    const answer = clean(rule?.answer, 1500)
    if (!question || !answer) throw fail(400, 'Cada regla requiere una pregunta y una respuesta.')
    return { question, answer }
  })
  const settings = {
    mode: input.mode, provider: input.provider, rules,
    fallback: clean(input.fallback, 1500), endpoint: clean(input.endpoint, 550),
    model: clean(input.model, 160), instructions: clean(input.instructions, 6000),
    customBody: clean(input.customBody ?? '', 6000), authHeader: clean(input.authHeader ?? 'Authorization', 64),
    authPrefix: clean(input.authPrefix ?? 'Bearer', 50),
    responsePath: clean(input.responsePath, 150) || defaults.responsePath,
  }
  if (!settings.fallback) throw fail(400, 'Escribe una respuesta de respaldo.')
  if (settings.mode === 'ai') {
    try {
      const url = new URL(settings.endpoint)
      if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443')) throw new Error()
    } catch { throw fail(400, 'Indica la URL HTTPS pública del proveedor.') }
    if (settings.provider === 'custom') {
      const header = settings.authHeader.toLowerCase()
      if (!/^(authorization|x-[a-z0-9-]+|api-key)$/.test(header) || /[\r\n]/.test(settings.authPrefix)) {
        throw fail(400, 'Usa Authorization, api-key o una cabecera que empiece por X-.')
      }
      try { JSON.parse(settings.customBody) }
      catch { throw fail(400, 'El cuerpo de la solicitud debe ser JSON válido.') }
    }
  }
  return settings
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
  res.setHeader('Cache-Control', 'no-store')
  const send = (status, data) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(data))
  }
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    const method = req.method
    const route = method + ' ' + path
    if (route === 'GET /health') return send(200, { ok: query('SELECT 1 AS ok').ok === 1 })
    if (method === 'GET' && files.has(path)) {
      const file = files.get(path)
      res.writeHead(200, { 'content-type': file.type })
      return res.end(file.bytes)
    }
    if (method === 'POST' && (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) throw fail(403, 'Origen inválido.')
    const token = req.headers.cookie?.match(/(?:^|;\s*)nx_session=([a-f0-9]{64})(?:;|$)/)?.[1]
    const sessionKey = value => digest(managed ? managed.namespace + ':' + managed.admin + ':' + value : value)
    const session = token && sessionKey(token)
    const user = session && query('SELECT a.* FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE token=? AND expires>?', session, Date.now())
    if (route === 'GET /api/session') return send(200, { user: user ? summary(user) : null, contact, managed: !!managed })
    if (route === 'POST /api/register' || route === 'POST /api/login') {
      limit('auth:' + req.socket.remoteAddress, 25, 600000)
      const input = await json(req)
      let record
      let age = 7 * 86400
      if (managed) {
        if (path.endsWith('/register')) {
          const { error } = await managed.register(registration(input))
          if (error) throw fail(error.status === 429 ? 429 : 400, error.status === 429
            ? 'Espera unos minutos antes de pedir otro correo.' : 'Supabase no pudo completar el registro. Revisa el correo y la configuración de envío.')
          return send(200, { confirmationRequired: true })
        }
        const { data, error } = await managed.login(clean(input.email, 254).toLowerCase(), cleanPassword(input.password))
        if (error) {
          if (error.code === 'email_not_confirmed') throw fail(403, 'Confirma tu correo antes de iniciar sesión.')
          if (error.status === 429) throw fail(429, 'Demasiados intentos. Vuelve a intentar más tarde.')
          if (!error.status || error.status >= 500) throw fail(503, 'El servicio de acceso está temporalmente indisponible.')
          throw fail(401, 'Correo o contraseña incorrectos.')
        }
        record = matchManagedIdentity(data.user)
        age = Math.min(3600, data.session?.expires_in || 3600)
      } else if (path.endsWith('/register')) record = await createAccount(input)
      else {
        record = query('SELECT * FROM accounts WHERE email=?', clean(input.email, 254).toLowerCase())
        const supplied = await passwordHash(cleanPassword(input.password), record?.password.split(':')[0] || '0000000000')
        if (!record?.password || !timingSafeEqual(Buffer.from(record.password), Buffer.from(supplied))) throw fail(401, 'Correo o contraseña incorrectos.')
      }
      if (session) run('DELETE FROM sessions WHERE token=?', session)
      const next = randomBytes(32).toString('hex')
      run('INSERT INTO sessions VALUES (?,?,?)', sessionKey(next), record.id, Date.now() + age * 1000)
      res.setHeader('Set-Cookie', cookie(next, age))
      return send(200, { user: summary(record) })
    }
    if (!user) throw fail(401, 'Inicia sesión para continuar.')
    if (route === 'POST /api/logout') {
      await json(req)
      run('DELETE FROM sessions WHERE token=?', session)
      res.setHeader('Set-Cookie', cookie('', 0))
      return send(200, {})
    }
    if (route === 'GET /api/accounts' || route === 'POST /api/accounts') {
      if (user.role !== 'admin') throw fail(403, 'Se requiere acceso administrativo.')
      if (method === 'GET') return send(200, db.prepare("SELECT id,name,email,access,replies,enabled,connect FROM accounts WHERE role='customer' ORDER BY id DESC").all())
      const input = await json(req)
      if (!Number.isSafeInteger(input.id) || !['active', 'suspended'].includes(input.access)) throw fail(400, 'Acción inválida.')
      const change = run("UPDATE accounts SET access=?, connect=CASE WHEN ?='suspended' THEN 0 ELSE connect END WHERE id=? AND role='customer'", input.access, input.access, input.id)
      if (!change.changes) throw fail(404, 'No se encontró el cliente.')
      if (input.access === 'suspended') socket.stop(input.id)
      return send(200, {})
    }
    if (user.access !== 'active') throw fail(403, 'Esta cuenta está pendiente de activación o suspendida.')
    const id = user.id
    if (route === 'GET /api/analytics') {
      const start = new Date(); start.setUTCHours(0,0,0,0); start.setUTCDate(start.getUTCDate()-6)
      const rows = db.prepare("SELECT strftime('%Y-%m-%d',created_at/1000,'unixepoch') AS day, count(*) AS total FROM reply_activity WHERE account_id=? AND created_at>=? GROUP BY day").all(id,start.getTime())
      const days = Array.from({length:7},(_,i)=>{const day=new Date(start.getTime()+i*86400000).toISOString().slice(0,10);return {day,total:rows.find(r=>r.day===day)?.total||0}})
      return send(200,{days,total:user.replies,trackedSinceUpgrade:true})
    }
    if (route === 'GET /api/config') return send(200, { settings: JSON.parse(user.settings), hasKey: !!user.secret, enabled: !!user.enabled, replies: user.replies })
    if (route === 'POST /api/config') {
      const input = await json(req)
      const current = account(id)
      if (current.access !== 'active') throw fail(403, 'La cuenta ya no está activa.')
      const settings = settingsFrom(input.settings || {})
      const key = clean(input.key || '', 1024)
      const previous = JSON.parse(current.settings)
      const sameDestination = settings.endpoint === previous.endpoint && settings.provider === previous.provider
      const secret = input.removeKey ? null : key ? encrypt(key) : sameDestination ? current.secret : null
      if (settings.mode === 'ai' && (!settings.endpoint || !settings.model || !secret)) throw fail(400, 'Para activar la IA, completa el proveedor, el modelo y la clave.')
      run('UPDATE accounts SET settings=?,secret=? WHERE id=?', JSON.stringify(settings), secret, id)
      return send(200, { hasKey: !!secret })
    }
    if (route === 'POST /api/test') {
      const input = await json(req)
      const message = clean(input.message, 4000)
      if (!message) throw fail(400, 'Escribe un mensaje para la prueba.')
      limit('test:' + id, 20, 60000)
      try { return send(200, await reply(JSON.parse(user.settings), message, decrypt(user.secret), true)) }
      catch (e) {
        const safe = /^(Completa|Usa una URL|El proveedor)/.test(e.message)
        throw fail(502, safe ? e.message : 'No se pudo conectar con el proveedor de IA.')
      }
    }
    if (route === 'GET /api/whatsapp') return send(200, socket.status(id))
    if (route === 'POST /api/whatsapp') {
      const input = await json(req)
      if (account(id).access !== 'active') throw fail(403, 'La cuenta ya no está activa.')
      if (input.action === 'connect') {
        limit('connect:' + id, 10, 60000)
        run('UPDATE accounts SET connect=1 WHERE id=?', id)
        await socket.open(id, true)
      } else if (input.action === 'stop') {
        run('UPDATE accounts SET connect=0 WHERE id=?', id)
        socket.stop(id)
      } else if (input.action === 'enable' || input.action === 'pause') {
        run('UPDATE accounts SET enabled=? WHERE id=?', Number(input.action === 'enable'), id)
      } else throw fail(400, 'Acción inválida.')
      return send(200, socket.status(id))
    }
    throw fail(404, 'Página no encontrada.')
  } catch (e) {
    if (!e.status) console.error('Error interno', e.code || e.name)
    if (!res.headersSent && !res.destroyed) send(e.status || 500, { error: e.status ? e.message : 'Ocurrió un error inesperado.' })
  }
})

function cleanPassword(value) {
  if (typeof value !== 'string' || !value.length || value.length > 128) throw fail(400, 'Contraseña inválida.')
  return value
}

server.listen(Number(process.env.PORT || 3080), process.env.HOST || '127.0.0.1', () => console.log('NexoBot disponible', server.address().port))
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => {
  socket.shutdown()
  server.close()
  setTimeout(() => process.exit(0), 2000).unref()
})
