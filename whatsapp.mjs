import makeSocket, { DisconnectReason, BufferJSON, initAuthCreds, proto } from 'baileys'
import QRCode from 'qrcode'
import pino from 'pino'

export function whatsapp(db, encrypt, decrypt, answer, sent) {
  db.exec(`CREATE TABLE IF NOT EXISTS whatsapp_auth (
    account_id INTEGER REFERENCES accounts(id), category TEXT, key TEXT, value TEXT NOT NULL,
    PRIMARY KEY(account_id, category, key)
  )`)
  const read = db.prepare('SELECT value FROM whatsapp_auth WHERE account_id=? AND category=? AND key=?')
  const write = db.prepare('INSERT OR REPLACE INTO whatsapp_auth VALUES (?,?,?,?)')
  const remove = db.prepare('DELETE FROM whatsapp_auth WHERE account_id=? AND category=? AND key=?')
  const reset = db.prepare('DELETE FROM whatsapp_auth WHERE account_id=?')
  const get = (account, category, key) => {
    const row = read.get(account, category, key)
    return row && JSON.parse(decrypt(row.value), BufferJSON.reviver)
  }
  const set = (account, category, key, value) => value
    ? write.run(account, category, key, encrypt(JSON.stringify(value, BufferJSON.replacer)))
    : remove.run(account, category, key)

  function auth(account, active) {
    const creds = get(account, 'credentials', '') || initAuthCreds()
    return {
      creds,
      keys: {
        async get(category, ids) {
          return Object.fromEntries(ids.map(key => {
            const value = get(account, category, key)
            return [key, category === 'app-state-sync-key' && value ? proto.Message.AppStateSyncKeyData.fromObject(value) : value]
          }))
        },
        async set(changes) {
          if (!active()) return
          db.exec('BEGIN')
          try {
            for (const [category, keys] of Object.entries(changes)) {
              for (const [key, value] of Object.entries(keys)) set(account, category, key, value)
            }
            db.exec('COMMIT')
          } catch (error) { db.exec('ROLLBACK'); throw error }
        },
      },
    }
  }
  const sessions = new Map()
  const logger = pino({ level: 'silent' })

  async function open(id, manual = false) {
    const previous = sessions.get(id)
    const retry = manual && ['expired', 'error'].includes(previous?.status)
    if (previous && !retry) return
    if (retry) stop(id)
    const session = { status: 'connecting', qr: null, timer: null, seen: new Set(), queue: Promise.resolve(), queued: 0 }
    sessions.set(id, session)
    const active = () => sessions.get(id) === session
    try {
      const state = auth(id, active)
      const socket = makeSocket({ auth: state, logger, syncFullHistory: false, markOnlineOnConnect: false })
      session.socket = socket
      socket.ev.on('creds.update', () => {
        if (!active()) return
        try { set(id, 'credentials', '', state.creds) }
        catch { console.error('Error al guardar sesión', id) }
      })
      socket.ev.on('connection.update', async ({ connection, qr, lastDisconnect }) => {
        if (!active()) return
        if (qr) {
          session.status = 'qr'
          const revision = session.qrRevision = Symbol()
          try {
            const frame = await QRCode.toDataURL(qr, { margin: 2, width: 320 })
            if (active() && session.qrRevision === revision && session.status === 'qr') session.qr = frame
          } catch { session.status = 'error' }
        }
        if (connection === 'open') {
          session.status = 'connected'
          session.qr = null
        }
        if (connection === 'close') {
          session.qr = null
          const code = lastDisconnect?.error?.output?.statusCode
          if (code === DisconnectReason.loggedOut || code === DisconnectReason.connectionReplaced || session.status === 'qr' && !state.creds.registered) {
            if (code === DisconnectReason.loggedOut) reset.run(id)
            session.status = 'expired'
            return
          }
          if (!state.creds.registered && code !== DisconnectReason.restartRequired) {
            session.status = 'error'
            return
          }
          session.status = 'reconnecting'
          session.timer = setTimeout(() => {
            if (!active()) return
            sessions.delete(id)
            void open(id)
          }, code === DisconnectReason.restartRequired ? 1000 : 6000)
        }
      })
      socket.ev.on('messages.upsert', ({ type, messages }) => {
        if (!active() || type !== 'notify') return
        for (const message of messages) {
          const { remoteJid: jid, fromMe, id: messageId } = message.key
          if (fromMe || !messageId || !jid || !/@(s\.whatsapp\.net|lid)$/.test(jid) || session.seen.has(messageId)) continue
          if (Date.now() / 1000 - Number(message.messageTimestamp) > 120) continue
          const text = message.message?.conversation ?? message.message?.extendedTextMessage?.text
          if (!text?.trim() || session.queued >= 80) continue
          session.seen.add(messageId)
          if (session.seen.size > 2000) session.seen.delete(session.seen.values().next().value)
          session.queued += 1
          session.queue = session.queue.then(async () => {
            if (!active() || session.status !== 'connected') return
            const result = await answer(id, text.slice(0, 4000))
            if (result && active() && session.status === 'connected') {
              await socket.sendMessage(jid, { text: result })
              sent(id)
            }
          }).catch(() => console.error('Error al responder un mensaje', id)).finally(() => { session.queued -= 1 })
        }
      })
    } catch {
      if (active()) session.status = 'error'
    }
  }

  function stop(id) {
    const session = sessions.get(id)
    if (!session) return
    sessions.delete(id)
    clearTimeout(session.timer)
    if (session.socket && !['expired', 'reconnecting'].includes(session.status)) session.socket.end(undefined)
  }

  return {
    open,
    stop,
    status: id => ({ status: sessions.get(id)?.status || 'offline', qr: sessions.get(id)?.qr || null }),
    shutdown: () => [...sessions.keys()].forEach(stop),
  }
}
