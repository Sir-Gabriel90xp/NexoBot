import { lookup } from 'node:dns/promises'
import { request } from 'node:https'
import ipaddr from 'ipaddr.js'

export const defaults = {
  mode: 'scripts', fallback: 'Gracias por escribirnos. Una persona de nuestro equipo te atenderá pronto.',
  rules: [
    { question: 'Hola, buenas, saludos', answer: '¡Hola! Gracias por escribirnos. ¿En qué podemos ayudarte?' },
    { question: 'horario, horarios, a qué hora abren', answer: 'Nuestro horario es de lunes a viernes, de 9:00 a. m. a 6:00 p. m.' },
  ],
  customBody: '', authHeader: 'Authorization', authPrefix: 'Bearer', provider: 'compatible', endpoint: '', model: '', instructions: '', responsePath: 'choices.0.message.content',
}

const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function match(settings, message) {
  const input = normalize(message)
  const aliases = settings.rules.flatMap(rule => rule.question.split(',').map(word => [normalize(word), rule.answer]))
    .filter(([word]) => word).sort((a, b) => b[0].length - a[0].length)
  return (aliases.find(([word]) => input === word) ??
    aliases.find(([word]) => !/^\d+$/.test(word) && (' ' + input + ' ').includes(' ' + word + ' ')))?.[1]
}

export async function publicPost(endpoint, headers, body) {
  const url = new URL(endpoint)
  if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443')) {
    throw new Error('Usa una URL HTTPS pública en el puerto 443.')
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, '')
  const address = await lookup(hostname)
  if (ipaddr.process(address.address).range() !== 'unicast') throw new Error('El proveedor debe usar una dirección pública.')
  return new Promise((resolve, reject) => {
    const req = request(url, {
      method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, agent: false,
      signal: AbortSignal.timeout(15000),
      lookup: (_host, opts, callback) => opts.all ? callback(null, [address]) : callback(null, address.address, address.family),
    }, res => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume()
        reject(new Error('El proveedor respondió con HTTP ' + res.statusCode + '.'))
        return
      }
      let raw = ''
      res.setEncoding('utf8')
      res.on('data', chunk => {
        raw += chunk
        if (raw.length > 512000) req.destroy(new Error('La respuesta del proveedor excedió el límite.'))
      })
      res.on('end', () => {
        try { resolve(JSON.parse(raw)) } catch { reject(new Error('El proveedor devolvió una respuesta inválida.')) }
      })
      res.on('error', reject)
    })
    req.on('error', reject)
    req.end(JSON.stringify(body))
  })
}

export async function reply(settings, message, key, strict = false, post = publicPost) {
  const scripted = match(settings, message)
  if (settings.mode === 'scripts') return { text: scripted || settings.fallback, source: scripted ? 'Regla' : 'Respuesta de respaldo' }
  try {
    if (!settings.endpoint || !settings.model || !key) throw new Error('Completa la URL, el modelo y la clave del proveedor.')
    const system = [
      'Responde al cliente de forma breve. Usa los datos del negocio que se indican abajo. Si falta información, indica que lo atenderá el equipo.',
      settings.instructions,
      ...settings.rules.map(rule => rule.question + ': ' + rule.answer),
    ].join('\n')
    let headers = { authorization: 'Bearer ' + key }
    let body = { model: settings.model, messages: [{ role: 'system', content: system }, { role: 'user', content: message }], max_tokens: 400 }
    let path = settings.responsePath
    if (settings.provider === 'anthropic') {
      headers = { 'x-api-key': key, 'anthropic-version': '2023-06-01' }
      body = { model: settings.model, system, messages: [{ role: 'user', content: message }], max_tokens: 400 }
      path = 'content.0.text'
    }
    if (settings.provider === 'gemini') {
      headers = { 'x-goog-api-key': key }
      body = { system_instruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: message }] }], generationConfig: { maxOutputTokens: 512 } }
      path = 'candidates.0.content.parts.0.text'
    }
    if (settings.provider === 'custom') {
      const variables = { model: settings.model, system, message }
      const substitute = value => {
        if (typeof value === 'string') return value.replace(/\{\{(model|system|message)\}\}/g, (_, name) => variables[name])
        if (Array.isArray(value)) return value.map(substitute)
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, substitute(item)]))
        return value
      }
      headers = { [settings.authHeader.toLowerCase()]: [settings.authPrefix, key].filter(Boolean).join(' ') }
      body = substitute(JSON.parse(settings.customBody))
    }
    const response = await post(settings.endpoint, headers, body)
    const answer = path.split('.').reduce((value, field) => value && Object.hasOwn(value, field) ? value[field] : undefined, response)
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('El proveedor no devolvió texto en la ruta configurada.')
    return { text: answer.trim().slice(0, 3500), source: 'IA' }
  } catch (error) {
    if (strict) throw error
    return { text: scripted || settings.fallback, source: scripted ? 'Regla de respaldo' : 'Respuesta de respaldo' }
  }
}
