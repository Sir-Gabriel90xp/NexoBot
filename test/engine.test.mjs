import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaults, match, reply, publicPost } from '../engine.mjs'

test('los guiones admiten variantes sin acentos y evitan coincidencias parciales', async () => {
  assert.equal(match(defaults, 'Buenos días, ¿a que hora abren?'), defaults.rules[1].answer)
  assert.equal(match(defaults, 'horarioso'), undefined)
  assert.equal((await reply(defaults, 'ayuda')).text, defaults.fallback)
})

test('el adaptador personalizado envía el JSON y extrae el texto configurado', async () => {
  const settings = { ...defaults, mode: 'ai', provider: 'custom', endpoint: 'https://example.com', model: 'demo',
    authHeader: 'X-API-Key', authPrefix: '', customBody: '{"input":"{{message}}","model":"{{model}}"}', responsePath: 'data.answer' }
  const result = await reply(settings, '¿Puedes decir "hola"?', 'test-key', true, async (url, headers, body) => {
    assert.equal(url, settings.endpoint)
    assert.deepEqual(headers, { 'x-api-key': 'test-key' })
    assert.deepEqual(body, { input: '¿Puedes decir "hola"?', model: 'demo' })
    return { data: { answer: 'Hola' } }
  })
  assert.deepEqual(result, { text: 'Hola', source: 'IA' })
})

test('un fallo de IA usa el guion y el simulador reporta el fallo', async () => {
  const settings = { ...defaults, mode: 'ai', endpoint: 'https://example.com', model: 'demo' }
  const unavailable = async () => { throw new Error('Fallo de prueba') }
  assert.equal((await reply(settings, 'hola', 'test', false, unavailable)).source, 'Regla de respaldo')
  await assert.rejects(reply(settings, 'hola', 'test', true, unavailable), /Fallo de prueba/)
})

test('se rechaza el acceso desde el proveedor a direcciones locales', async () => {
  await assert.rejects(publicPost('https://127.0.0.1', {}, {}), /dirección pública/)
  await assert.rejects(publicPost('https://[::ffff:127.0.0.1]', {}, {}), /dirección pública/)
  await assert.rejects(publicPost('http://example.com', {}, {}), /HTTPS/)
})
