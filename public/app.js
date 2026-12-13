const app = document.querySelector('#app')
const toast = document.querySelector('#toast')
const state = { managed: false, feedback: '', user: null, contact: '', page: 'home', auth: 'login', config: null, wa: { status: 'offline' }, clients: [] }
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
const nexoMascot = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20320%20320%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bubble%22%20x1%3D%2252%22%20y1%3D%2234%22%20x2%3D%22269%22%20y2%3D%22284%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20stop-color%3D%22%234DEB9F%22%2F%3E%3Cstop%20offset%3D%22.49%22%20stop-color%3D%22%2312B978%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23087454%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22shell%22%20x1%3D%2295%22%20y1%3D%2283%22%20x2%3D%22235%22%20y2%3D%22218%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20stop-color%3D%22%23FFFFFF%22%2F%3E%3Cstop%20offset%3D%22.53%22%20stop-color%3D%22%23EAF6F0%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23A0C7B8%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22screen%22%20x1%3D%22103%22%20y1%3D%22111%22%20x2%3D%22223%22%20y2%3D%22199%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20stop-color%3D%22%23183E3A%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23081D23%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M160%2017C82%2017%2019%2078%2019%20155c0%2027%208%2052%2022%2073l-18%2064c-1%204%203%207%207%206l66-20c19%2010%2041%2016%2064%2016%2078%200%20141-62%20141-139S238%2017%20160%2017Z%22%20fill%3D%22url(%23bubble)%22%2F%3E%3Cpath%20d%3D%22M160%2030C89%2030%2032%2086%2032%20155c0%2027%209%2051%2023%2072l-15%2052%2055-16c19%2011%2041%2018%2065%2018%2071%200%20128-56%20128-126S231%2030%20160%2030Z%22%20fill%3D%22%23E8FFF2%22%2F%3E%3Cpath%20d%3D%22M160%2042C96%2042%2044%2093%2044%20155c0%2023%207%2045%2020%2063l-10%2043%2043-13c19%2013%2040%2021%2063%2021%2064%200%20116-51%20116-114S224%2042%20160%2042Z%22%20fill%3D%22%23D2F6E5%22%2F%3E%3Cpath%20d%3D%22M160%2094V70%22%20stroke%3D%22%23087454%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%22160%22%20cy%3D%2263%22%20r%3D%2213%22%20fill%3D%22%2316B978%22%20stroke%3D%22%23F1FFF7%22%20stroke-width%3D%224%22%2F%3E%3Crect%20x%3D%2266%22%20y%3D%22126%22%20width%3D%2226%22%20height%3D%2263%22%20rx%3D%2213%22%20fill%3D%22%23087454%22%2F%3E%3Crect%20x%3D%22228%22%20y%3D%22126%22%20width%3D%2226%22%20height%3D%2263%22%20rx%3D%2213%22%20fill%3D%22%23087454%22%2F%3E%3Crect%20x%3D%2278%22%20y%3D%2294%22%20width%3D%22164%22%20height%3D%22124%22%20rx%3D%2252%22%20fill%3D%22url(%23shell)%22%20stroke%3D%22%2377AD9B%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2294%22%20y%3D%22110%22%20width%3D%22132%22%20height%3D%2292%22%20rx%3D%2234%22%20fill%3D%22url(%23screen)%22%2F%3E%3Cpath%20d%3D%22M112%20124c10-7%2024-10%2041-10%22%20stroke%3D%22%23FFFFFF%22%20stroke-opacity%3D%22.18%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M117%20151c4-12%2019-12%2023%200m40%200c4-12%2019-12%2023%200%22%20stroke%3D%22%238DFFC3%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M148%20167h24c0%208-5%2013-12%2013s-12-5-12-13Z%22%20fill%3D%22%238DFFC3%22%2F%3E%3Cpath%20d%3D%22M143%20219h34v9h-34z%22%20fill%3D%22%23087454%22%2F%3E%3Cpath%20d%3D%22M115%20256v-8c0-12%209-21%2021-21h48c12%200%2021%209%2021%2021v8a116%20116%200%200%201-90%200Z%22%20fill%3D%22url(%23shell)%22%20stroke%3D%22%2377AD9B%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M149%20251v-15l22%2015v-15%22%20stroke%3D%22%23087454%22%20stroke-width%3D%225%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cpath%20d%3D%22M242%2083v18m-9-9h18%22%20stroke%3D%22%2319B77A%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2280%22%20r%3D%224%22%20fill%3D%22%2319B77A%22%2F%3E%3C%2Fsvg%3E'
const brand = `<div class="brand nexo-brand"><img class="nexo-brand-image" src="${nexoMascot}" alt="" width="52" height="43"><span class="nexo-wordmark">Nexo<span>Bot</span><small>Agentes IA para WhatsApp</small></span></div>`
const nexoAvatar = `<img class="nexo-avatar-image" src="${nexoMascot}" width="35" height="35" alt="">`
const favicon = document.createElement('link'); favicon.rel='icon';favicon.type='image/svg+xml';favicon.href=nexoMascot;document.head.appendChild(favicon)
const button = (name, action, kind = 'secondary') => `<button class="button ${kind}" type="button" data-action="${action}">${name}</button>`
const statusLabels = { offline: 'Sin conexión', connecting: 'Conectando', qr: 'Escanea el QR', connected: 'Conectado', reconnecting: 'Reconectando', expired: 'Vuelve a vincular', error: 'Error de conexión' }
const accessLabels = { pending: 'Pendiente', active: 'Activo', suspended: 'Suspendido' }
const badge = (label, style = '') => `<span class="badge ${style}"><span class="dot"></span>${esc(label)}</span>`
const accessBadge = access => badge(accessLabels[access], access === 'active' ? 'good' : 'wait')
const waBadge = status => badge(statusLabels[status], status === 'connected' ? 'good' : status === 'offline' ? '' : 'wait')
const section = (title, subtitle) => `<header class="section-title"><h1>${title}</h1><p class="muted">${subtitle}</p></header>`
const contactLink = (label, kind = 'secondary') => state.contact
  ? `<a class="button ${kind}" href="https://wa.me/${esc(state.contact)}?text=${encodeURIComponent('Hola, quiero información sobre el servicio NexoBot.')}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : ''
let toastTimer
let dirty = false
let view = 0
let polling = false

async function api(path, body) {
  const response = await fetch('/api/' + path, body === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la solicitud.')
  return data
}

function notify(text, error = false) {
  toast.textContent = text
  toast.classList.toggle('bad', error)
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.hidden = true }, 5000)
}



function landingView(){
 const examples=[
 ['Comercio','¿Tienen delivery?','¡Hola! Sí, tenemos servicio de entrega. ¿En qué sector estás?'],
 ['Inmobiliaria','¿Qué propiedades tienen disponibles?','¡Bienvenido! Cuéntame qué tipo de propiedad buscas y tu presupuesto.'],
 ['Belleza','¿Cuánto cuesta un corte?','¡Hola! Te puedo compartir nuestros servicios y precios. ¿Qué estilo buscas?'],
 ['Servicios','¿Cuál es su horario?','¡Gracias por escribir! Nuestro horario es de lunes a sábado. ¿En qué te ayudamos?']
 ];
 const chosen=examples[state.marketingExample||0];
 return `<div class="marketing nx-site"><header class="marketing-nav">${brand}<nav aria-label="Menú comercial"><a href="#features">Soluciones</a><a href="#impact">Beneficios</a><a href="#industries">Sectores</a><a href="#how">Cómo funciona</a><a href="#pricing">Planes</a></nav><div class="row">${button('Iniciar sesión','access:login','ghost')}${button('Crear cuenta','access:register','primary')}</div></header>
 <main><section class="nx-hero nx-v3-hero"><div class="nx-hero-copy"><span class="nx-eyebrow"><span class="dot"></span> WHATSAPP + INTELIGENCIA ARTIFICIAL</span><h1>Tu negocio habla.<br> <span>WhatsApp</span><br> responde.</h1><p>Convierte preguntas en oportunidades. Configura un asistente de IA para atender consultas, mostrar tus servicios y liberar tiempo para tu equipo.</p><div class="row nx-actions">${button('Crear mi bot ↗','access:register','primary')}<a class="button secondary" href="#demo">▷ Probar demo interactiva</a></div><div class="nx-trust"><span>✓ Configuración sin código</span><span>✓ Control de tus respuestas</span></div><div class="nx-hero-platforms"><span>Compatible con formatos de IA</span><strong>OpenAI · Claude · Gemini · Groq</strong></div></div>
<div class="nx-stage nx-v3-stage nx-iphone-stage" aria-label="Demostración ilustrativa de conversación con NexoBot"><div class="nx-halo"></div><div class="nx-orbit"></div><div class="nx-iphone"><span class="nx-device-key nx-key-volume"></span><span class="nx-device-key nx-key-power"></span><div class="nx-iphone-screen"><div class="nx-ios-status"><strong>9:41</strong><span class="nx-dynamic-island"><i></i></span><div class="nx-ios-indicators"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20v-4m5 4v-8m5 8V8m5 12V4" stroke-width="3"/></svg><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a16 16 0 0 1 20 0M5 13a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="21" r="1" fill="currentColor"/></svg><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4"/><rect x="4" y="9" width="14" height="6" rx="1" fill="currentColor" stroke="none"/></svg></div></div><div class="nx-ios-chat-head"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span class="nx-phone-avatar">${nexoAvatar}</span><div class="nx-ios-title"><strong>NexoBot</strong><small>Asistente de IA · Demo</small></div><div class="nx-ios-call-icons"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4"/></svg><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-3 2c2 4 4 6 8 8l2-3 5 2v4c-9 2-21-10-18-18Z"/></svg></div></div><div class="nx-ios-wallpaper"><span class="nx-ios-date">Hoy</span><span class="nx-ios-encryption">Ejemplo de conversación automatizada</span></div><div class="nx-ios-compose"><span>＋</span><div>Mensaje <span><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 5V3m8 2V3M7 15l3-3 3 3 3-4 3 4"/></svg></span></div><span><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/></svg></span></div><div class="nx-ios-home"></div></div>
</div><div class="nx-chat-float-stack"><div class="nx-float-msg nx-msg-in" style="--order:0" tabindex="0"><span>¡Hola! ¿Hacen entregas a domicilio?</span><span class="nx-msg-meta">9:41</span></div><div class="nx-float-msg nx-msg-out" style="--order:1" tabindex="0"><span>¡Hola! 👋 Sí, hacemos entregas. ¿En qué sector estás?</span><span class="nx-msg-meta">9:41 <b>✓✓</b></span></div><div class="nx-float-msg nx-msg-in nx-msg-audio" style="--order:2" tabindex="0" aria-label="Ejemplo visual de nota de voz: Estoy en Santo Domingo"><span class="nx-voice-play">▶</span><div class="nx-voice-content"><div class="nx-voice-wave"><i style="--h:5px;--i:0"></i><i style="--h:9px;--i:1"></i><i style="--h:14px;--i:2"></i><i style="--h:20px;--i:3"></i><i style="--h:11px;--i:4"></i><i style="--h:7px;--i:5"></i><i style="--h:15px;--i:6"></i><i style="--h:24px;--i:7"></i><i style="--h:14px;--i:8"></i><i style="--h:9px;--i:9"></i><i style="--h:19px;--i:10"></i><i style="--h:27px;--i:11"></i><i style="--h:18px;--i:12"></i><i style="--h:8px;--i:13"></i><i style="--h:12px;--i:14"></i><i style="--h:22px;--i:15"></i><i style="--h:14px;--i:16"></i><i style="--h:7px;--i:17"></i><i style="--h:16px;--i:18"></i><i style="--h:24px;--i:19"></i><i style="--h:12px;--i:20"></i><i style="--h:19px;--i:21"></i><i style="--h:8px;--i:22"></i><i style="--h:13px;--i:23"></i><i style="--h:24px;--i:24"></i><i style="--h:17px;--i:25"></i><i style="--h:9px;--i:26"></i><i style="--h:6px;--i:27"></i><i style="--h:15px;--i:28"></i><i style="--h:21px;--i:29"></i><i style="--h:12px;--i:30"></i><i style="--h:8px;--i:31"></i><i style="--h:14px;--i:32"></i><i style="--h:18px;--i:33"></i><i style="--h:10px;--i:34"></i><i style="--h:6px;--i:35"></i><i style="--h:4px;--i:36"></i></div><span class="nx-msg-meta">0:04 · 9:42</span></div><span class="nx-voice-avatar">●</span></div><div class="nx-float-msg nx-msg-out" style="--order:3" tabindex="0"><span>¡Perfecto! Puedo compartirte el catálogo y las opciones de entrega.</span><span class="nx-msg-meta">9:42 <b>✓✓</b></span></div><div class="nx-float-msg nx-msg-in" style="--order:4" tabindex="0"><span>¡Genial, gracias!</span><span class="nx-msg-meta">9:43</span></div><div class="nx-float-msg nx-msg-out nx-msg-last" style="--order:5" tabindex="0"><span>¡Con gusto! Estoy aquí para ayudarte. 💚</span><span class="nx-msg-meta">9:43 <b>✓✓</b></span></div></div><div class="nx-device-caption"><i></i> CONVERSACIÓN ILUSTRATIVA <span>·</span> IA PARA WHATSAPP</div></div></section>
 <div class="nx-provider"><span>Configura tu motor de IA</span><div><strong class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23111111%22%20fill-rule%3D%22evenodd%22%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EOpenAI%3C%2Ftitle%3E%3Cpath%20d%3D%22M9.205%208.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357%201.356-.523%202.117-.523%202.854%200%204.662%202.212%204.662%204.566%200%20.167%200%20.357-.024.547l-4.71-2.759a.797.797%200%2000-.856%200l-5.97%203.473zm10.609%208.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473%201.95-1.118a.433.433%200%2001.476%200l4.543%202.617c1.309.76%202.189%202.378%202.189%203.948%200%201.808-1.07%203.473-2.76%204.163zM7.802%2012.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545%201.95-4.472%204.591-4.472%201%200%201.927.333%202.712.928L8.23%205.067c-.285.166-.428.404-.428.737v6.898zM12%2015.128l-2.795-1.57v-3.33L12%208.658l2.795%201.57v3.33L12%2015.128zm1.796%207.23c-1%200-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974%201.142c.167.095.238.238.238.428v5.233c0%202.545-1.974%204.472-4.614%204.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482%204.482%200%20014.21%206.327v5.423c0%20.333.143.571.428.738l5.947%203.449-1.95%201.118a.432.432%200%2001-.476%200zm-.262%203.9c-2.688%200-4.662-2.021-4.662-4.519%200-.19.024-.38.047-.57l4.686%202.71c.286.167.571.167.856%200l5.97-3.448v2.26c0%20.19-.07.333-.237.428l-4.543%202.616c-.619.357-1.356.523-2.117.523zm5.899%202.83a5.947%205.947%200%20005.827-4.756C22.287%2018.339%2024%2015.84%2024%2013.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498%200-3.401-2.759-5.947-5.946-5.947-.642%200-1.26.095-1.88.31A5.962%205.962%200%200010.205%200a5.947%205.947%200%2000-5.827%204.757C1.713%205.447%200%207.945%200%2010.49c0%201.666.713%203.283%201.998%204.448-.119.5-.19%201-.19%201.499%200%203.401%202.759%205.946%205.946%205.946.642%200%201.26-.095%201.88-.309a5.96%205.96%200%20004.162%201.713z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="28" height="28" decoding="async">OpenAI</strong><strong class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EClaude%3C%2Ftitle%3E%3Cpath%20d%3D%22M4.709%2015.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0%2011.784l.055-.352.48-.321.686.06%201.52.103%202.278.158%201.652.097%202.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686%201.908%201.476%202.491%201.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97%202.97%200%2001-.104-.729L6.283.134%206.696%200l.996.134.42.364.62%201.414%201.002%202.229%201.555%203.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286%201.851-.559%202.903-.364%201.942h.212l.243-.242.985-1.306%201.652-2.064.73-.82.85-.904.547-.431h1.033l.76%201.129-.34%201.166-1.064%201.347-.881%201.142-1.264%201.7-.79%201.36.073.11.188-.02%202.856-.606%201.543-.28%201.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061%201.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093%201.068%202.006%201.81%202.509%202.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649%202.345%203.521.122%201.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674%207.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434%201.967-2.18%202.945-1.726%201.845-.414.164-.717-.37.067-.662.401-.589%202.388-3.036%201.44-1.882.93-1.086-.006-.158h-.055L4.132%2018.56l-1.13.146-.487-.456.061-.746.231-.243%201.908-1.312-.006.006z%22%20fill%3D%22%23D97757%22%20fill-rule%3D%22nonzero%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="28" height="28" decoding="async">Claude</strong><strong class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EGemini%3C%2Ftitle%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22%233186FF%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-0-_R_0_)%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-1-_R_0_)%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-2-_R_0_)%22%3E%3C%2Fpath%3E%3Cdefs%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-0-_R_0_%22%20x1%3D%227%22%20x2%3D%2211%22%20y1%3D%2215.5%22%20y2%3D%2212%22%3E%3Cstop%20stop-color%3D%22%2308B962%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2308B962%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-1-_R_0_%22%20x1%3D%228%22%20x2%3D%2211.5%22%20y1%3D%225.5%22%20y2%3D%2211%22%3E%3Cstop%20stop-color%3D%22%23F94543%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23F94543%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-2-_R_0_%22%20x1%3D%223.5%22%20x2%3D%2217.5%22%20y1%3D%2213.5%22%20y2%3D%2212%22%3E%3Cstop%20stop-color%3D%22%23FABC12%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.46%22%20stop-color%3D%22%23FABC12%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3C%2Fsvg%3E" alt="" width="28" height="28" decoding="async">Gemini</strong><strong class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23F55036%22%20fill-rule%3D%22evenodd%22%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EGroq%3C%2Ftitle%3E%3Cpath%20d%3D%22M12.036%202c-3.853-.035-7%203-7.036%206.781-.035%203.782%203.055%206.872%206.908%206.907h2.42v-2.566h-2.292c-2.407.028-4.38-1.866-4.408-4.23-.029-2.362%201.901-4.298%204.308-4.326h.1c2.407%200%204.358%201.915%204.365%204.278v6.305c0%202.342-1.944%204.25-4.323%204.279a4.375%204.375%200%2001-3.033-1.252l-1.851%201.818A7%207%200%200012.029%2022h.092c3.803-.056%206.858-3.083%206.879-6.816v-6.5C18.907%204.963%2015.817%202%2012.036%202z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="28" height="28" decoding="async">Groq</strong></div><small>Mediante proveedores compatibles y sus respectivas claves API.</small></div>
 <section id="features" class="nx-section"><div class="nx-section-head"><span class="nx-eyebrow">CAPACIDADES</span><h2>Menos tareas repetitivas.<br>Más tiempo para tu negocio.</h2><p>Personaliza la atención desde un panel diseñado para que tengas el control.</p></div><div class="nx-bento">${[['◉','Conecta tu WhatsApp','Vincula tu dispositivo mediante un QR y gestiona la conexión desde el panel.'],['✧','Respuestas con inteligencia artificial','Configura el modelo, las instrucciones y el tono de tu marca.'],['≋','Guiones a tu medida','Define preguntas frecuentes, palabras clave y respuestas de respaldo.'],['▷','Prueba antes de activar','Ensaya tus respuestas con el simulador sin enviar mensajes a clientes.'],['↗','Actividad del bot','Consulta el volumen de respuestas y la actividad diaria de tu negocio.'],['▦','Control de tu cuenta','Pausa las respuestas y administra tu configuración cuando lo necesites.']].map(([i,t,d])=>`<article class="nx-feature"><span class="icon">${i}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
 <section id="impact" class="nx-section nx-impact nx-impact-auto"><div class="nx-section-head"><span class="nx-eyebrow">IMPACTO POTENCIAL · SIMULACIÓN EN VIVO</span><h2>Más conversaciones.<br><span>Más tiempo para crecer.</span></h2><p>Descubre cómo cambia el tiempo potencialmente recuperado según el volumen de consultas de un negocio.</p></div><div class="nx-impact-stage"><div class="nx-impact-toolbar"><span class="nx-impact-live"><i></i> <span id="nx-impact-status">Demostración automática</span></span><div class="nx-impact-switch"><button type="button" id="nx-impact-pause" aria-pressed="false">Ⅱ Pausar</button><button type="button" id="nx-impact-next" aria-label="Siguiente escenario">Siguiente →</button></div></div><div class="nx-impact-scene"><strong id="nx-impact-name">Comercio local</strong><span id="nx-impact-step">01 / 04</span></div><div class="nx-impact-pills"><div><span>Consultas diarias</span><strong id="nx-volume-out">100</strong></div><div><span>Minutos por consulta</span><strong id="nx-minutes-out">3</strong></div><div><span>Automatizables</span><strong id="nx-percent-out">60%</strong></div></div><div class="nx-numbers"><article style="--card-angle:7deg"><div class="nx-metric-icon"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M26 14a10 10 0 0 1-10 10H7l2-5a10 10 0 1 1 17-5Z"/><path d="m11 14 3 3 6-6"/></svg></div><span>Consultas automatizadas / día</span><strong id="nx-messages">60</strong><div class="nx-metric-foot"><span>Conversaciones</span><div class="nx-metric-track"><i id="nx-impact-bar"></i></div></div></article><article style="--card-angle:0deg"><div class="nx-metric-icon"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="16" cy="16" r="11"/><path d="M16 9v7l5 3"/></svg></div><span>Horas potenciales / día</span><strong id="nx-hours">3</strong><div class="nx-metric-foot"><span>Tiempo disponible para tu equipo</span></div></article><article style="--card-angle:-7deg"><div class="nx-metric-icon"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="22" height="20" rx="4"/><path d="M5 13h22M11 4v6M21 4v6m-10 9 4 3 6-6"/></svg></div><span>Horas potenciales / 30 días</span><strong id="nx-month">90</strong><div class="nx-metric-foot"><span>Proyección mensual</span></div></article></div><div class="nx-impact-progress" aria-hidden="true"><i id="nx-impact-progress-fill"></i></div><p class="nx-impact-note">Escenarios ilustrativos, no resultados medidos de NexoBot. Cálculo: consultas × porcentaje automatizable × minutos por consulta. Proyección de 30 días con actividad constante.</p></div></section>
<section id="workflow" class="nx-section nx-workflow"><div class="nx-section-head"><span class="nx-eyebrow">AUTOMATIZACIÓN CONECTADA</span><h2>De una pregunta a una respuesta.<br>En un solo flujo.</h2><p>Visualiza cómo NexoBot procesa una consulta entrante.</p></div><div class="nx-flow"><article><span class="nx-wa-icon"><svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M9 36 6 43l9-3a19 19 0 1 0-6-4Z"/><path fill="currentColor" d="M17 13c-4 1-5 5-2 10 4 7 13 13 18 10 2-1 4-4 2-5l-6-3-3 3c-4-2-6-4-8-8l2-2-2-5z"/></svg></span><h3>Cliente</h3><p>Envía un mensaje por WhatsApp</p></article><span class="nx-flow-arrow">→</span><article class="nx-flow-core"><span class="nx-orb"><img class="nexo-flow-image" src="${nexoMascot}" alt="NexoBot"></span><h3>NexoBot</h3><p>Aplica reglas o consulta tu IA</p></article><span class="nx-flow-arrow">→</span><article><span class="icon">✓</span><h3>Respuesta</h3><p>Devuelve información de tu negocio</p></article></div></section>
<section class="nx-section nx-compare"><div class="nx-section-head"><span class="nx-eyebrow">COMPARATIVA</span><h2>De responder a mano<br>a trabajar con automatización.</h2></div><div class="nx-table"><table><thead><tr><th>Capacidad</th><th>Atención manual</th><th>NexoBot</th></tr></thead><tbody><tr><td>Preguntas frecuentes</td><td>Repetir respuestas</td><td>✓ Guiones reutilizables</td></tr><tr><td>Personalización</td><td>Depende del equipo</td><td>✓ Instrucciones del negocio</td></tr><tr><td>Prueba de respuestas</td><td>Conversación real</td><td>✓ Simulador</td></tr><tr><td>Actividad</td><td>Registro manual</td><td>✓ Conteo de respuestas</td></tr><tr><td>Voz y telefonía</td><td>Atención humana</td><td>En desarrollo</td></tr></tbody></table></div></section>
<section class="nx-section nx-agent"><div class="nx-agent-art"><div class="nx-agent-ring"></div><div class="nexo-agent-mascot"><img src="${nexoMascot}" alt="Mascota NexoBot" width="160" height="130"></div><span class="nx-agent-tag">NEXO AI</span><div class="nx-agent-chip">✧ Motor configurable</div><div class="nx-agent-chip bottom">✓ Tus reglas, tu control</div></div><div><span class="nx-eyebrow">TU ASISTENTE DIGITAL</span><h2>La IA trabaja con las instrucciones de tu negocio.</h2><p class="muted">Elige tu proveedor, define el tono y establece respuestas de respaldo. Las funciones de voz, archivos e historial avanzado forman parte del desarrollo previsto.</p><div class="nx-agent-list"><span>✓ Respuestas basadas en instrucciones</span><span>✓ Guiones y preguntas frecuentes</span><span>✓ Claves API configurables</span><span>◷ Voz e historial avanzado · próximos</span></div><a href="#demo" class="button primary">Explorar demostración</a></div></section><section id="demo" class="nx-section nx-demo"><div><span class="nx-eyebrow">EXPLORA UNA DEMOSTRACIÓN</span><h2>Así podría conversar con tus clientes.</h2><p class="muted">Selecciona un sector y explora un ejemplo de respuesta. Esta demostración no conecta con WhatsApp ni envía mensajes reales.</p><div class="nx-tabs">${examples.map(([name],i)=>`<button type="button" class="button ${i===(state.marketingExample||0)?'primary':'secondary'}" data-action="marketing-example:${i}" aria-pressed="${i===(state.marketingExample||0)}">${name}</button>`).join('')}</div></div><div class="nx-demo-chat"><div class="nx-phone-head"><span class="nx-phone-avatar">${nexoAvatar}</span><div><strong>${esc(chosen[0])}</strong><small>Demostración NexoBot</small></div></div><div class="nx-chat"><div class="nx-message nx-in">${esc(state.marketingGoal||chosen[1])}</div><div class="nx-message nx-out">${esc(state.marketingGoal ? '¡Hola! Gracias por contactar con '+chosen[0]+'. Te compartimos la información de nuestro negocio. ¿Quieres que te orientemos sobre alguna opción en particular?' : chosen[2])}</div></div></div></section>
 <section id="industries" class="nx-section"><div class="nx-section-head"><span class="nx-eyebrow">SOLUCIONES POR SECTOR</span><h2>Un bot para tu tipo de negocio.</h2><p>Adapta tus respuestas a las preguntas que recibes cada día.</p></div><div class="grid">${[['▤','Tiendas y comercio','Comparte precios, productos, horarios y condiciones de entrega.'],['⌂','Inmobiliarias','Responde consultas iniciales sobre propiedades y visitas.'],['✦','Belleza y barberías','Informa sobre servicios, precios y horarios.'],['✚','Centros de bienestar','Comunica horarios, ubicación y requisitos de asistencia.'],['▧','Restaurantes','Comparte el menú, horarios y opciones de entrega.'],['◎','Servicios profesionales','Explica tus servicios y orienta a nuevos prospectos.']].map(([i,t,d])=>`<article class="nx-feature"><span class="icon">${i}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
 <section id="how" class="nx-section"><div class="nx-section-head"><span class="nx-eyebrow">PRIMEROS PASOS</span><h2>De tu cuenta a tu primer bot.</h2></div><div class="nx-steps">${[['01','Crea tu espacio','Regístrate y solicita la activación.'],['02','Personaliza','Configura tus respuestas y tu proveedor de IA si lo deseas.'],['03','Vincula','Escanea el QR desde tu teléfono.'],['04','Prueba y activa','Revisa el simulador y habilita las respuestas cuando estés listo.']].map(([n,t,d])=>`<article><span>${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
 <section id="pricing" class="nx-section"><div class="nx-section-head"><span class="nx-eyebrow">PLANES</span><h2>Crece a tu ritmo.</h2><p>Planes previstos para el lanzamiento. El acceso gratuito, los precios y las funciones premium todavía no están habilitados comercialmente.</p></div><div class="grid pricing-grid"><article class="nx-feature stack"><span class="badge">Inicial</span><h2>Gratis</h2><p>Guiones y preguntas frecuentes.</p>${button('Crear cuenta','access:register')}</article><article class="nx-feature stack pricing-featured"><span class="badge">Pro</span><h2>Por confirmar</h2><p>Automatización con IA y configuración avanzada.</p>${button('Solicitar acceso','access:register','primary')}</article><article class="nx-feature stack"><span class="badge">Business</span><h2>A medida</h2><p>Voz y telefonía previstas en futuras versiones.</p>${button('Solicitar información','access:register')}</article></div></section>
 <section id="integrations" class="nx-section"><div class="nx-section-head"><span class="nx-eyebrow">ECOSISTEMA</span><h2>Elige las herramientas de tu asistente.</h2><p>Proveedores compatibles con el motor de texto. Otras integraciones están previstas, no activas.</p></div><div class="nx-integrations"><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23111111%22%20fill-rule%3D%22evenodd%22%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EOpenAI%3C%2Ftitle%3E%3Cpath%20d%3D%22M9.205%208.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357%201.356-.523%202.117-.523%202.854%200%204.662%202.212%204.662%204.566%200%20.167%200%20.357-.024.547l-4.71-2.759a.797.797%200%2000-.856%200l-5.97%203.473zm10.609%208.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473%201.95-1.118a.433.433%200%2001.476%200l4.543%202.617c1.309.76%202.189%202.378%202.189%203.948%200%201.808-1.07%203.473-2.76%204.163zM7.802%2012.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545%201.95-4.472%204.591-4.472%201%200%201.927.333%202.712.928L8.23%205.067c-.285.166-.428.404-.428.737v6.898zM12%2015.128l-2.795-1.57v-3.33L12%208.658l2.795%201.57v3.33L12%2015.128zm1.796%207.23c-1%200-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974%201.142c.167.095.238.238.238.428v5.233c0%202.545-1.974%204.472-4.614%204.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482%204.482%200%20014.21%206.327v5.423c0%20.333.143.571.428.738l5.947%203.449-1.95%201.118a.432.432%200%2001-.476%200zm-.262%203.9c-2.688%200-4.662-2.021-4.662-4.519%200-.19.024-.38.047-.57l4.686%202.71c.286.167.571.167.856%200l5.97-3.448v2.26c0%20.19-.07.333-.237.428l-4.543%202.616c-.619.357-1.356.523-2.117.523zm5.899%202.83a5.947%205.947%200%20005.827-4.756C22.287%2018.339%2024%2015.84%2024%2013.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498%200-3.401-2.759-5.947-5.946-5.947-.642%200-1.26.095-1.88.31A5.962%205.962%200%200010.205%200a5.947%205.947%200%2000-5.827%204.757C1.713%205.447%200%207.945%200%2010.49c0%201.666.713%203.283%201.998%204.448-.119.5-.19%201-.19%201.499%200%203.401%202.759%205.946%205.946%205.946.642%200%201.26-.095%201.88-.309a5.96%205.96%200%20004.162%201.713z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>OpenAI</strong></div><small>Formato compatible</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EClaude%3C%2Ftitle%3E%3Cpath%20d%3D%22M4.709%2015.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0%2011.784l.055-.352.48-.321.686.06%201.52.103%202.278.158%201.652.097%202.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686%201.908%201.476%202.491%201.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97%202.97%200%2001-.104-.729L6.283.134%206.696%200l.996.134.42.364.62%201.414%201.002%202.229%201.555%203.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286%201.851-.559%202.903-.364%201.942h.212l.243-.242.985-1.306%201.652-2.064.73-.82.85-.904.547-.431h1.033l.76%201.129-.34%201.166-1.064%201.347-.881%201.142-1.264%201.7-.79%201.36.073.11.188-.02%202.856-.606%201.543-.28%201.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061%201.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093%201.068%202.006%201.81%202.509%202.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649%202.345%203.521.122%201.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674%207.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434%201.967-2.18%202.945-1.726%201.845-.414.164-.717-.37.067-.662.401-.589%202.388-3.036%201.44-1.882.93-1.086-.006-.158h-.055L4.132%2018.56l-1.13.146-.487-.456.061-.746.231-.243%201.908-1.312-.006.006z%22%20fill%3D%22%23D97757%22%20fill-rule%3D%22nonzero%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>Claude</strong></div><small>Adaptador de texto</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EGemini%3C%2Ftitle%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22%233186FF%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-0-_R_0_)%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-1-_R_0_)%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M20.616%2010.835a14.147%2014.147%200%2001-4.45-3.001%2014.111%2014.111%200%2001-3.678-6.452.503.503%200%2000-.975%200%2014.134%2014.134%200%2001-3.679%206.452%2014.155%2014.155%200%2001-4.45%203.001c-.65.28-1.318.505-2.002.678a.502.502%200%20000%20.975c.684.172%201.35.397%202.002.677a14.147%2014.147%200%20014.45%203.001%2014.112%2014.112%200%20013.679%206.453.502.502%200%2000.975%200c.172-.685.397-1.351.677-2.003a14.145%2014.145%200%20013.001-4.45%2014.113%2014.113%200%20016.453-3.678.503.503%200%20000-.975%2013.245%2013.245%200%2001-2.003-.678z%22%20fill%3D%22url(%23lobe-icons-gemini-2-_R_0_)%22%3E%3C%2Fpath%3E%3Cdefs%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-0-_R_0_%22%20x1%3D%227%22%20x2%3D%2211%22%20y1%3D%2215.5%22%20y2%3D%2212%22%3E%3Cstop%20stop-color%3D%22%2308B962%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2308B962%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-1-_R_0_%22%20x1%3D%228%22%20x2%3D%2211.5%22%20y1%3D%225.5%22%20y2%3D%2211%22%3E%3Cstop%20stop-color%3D%22%23F94543%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23F94543%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-gemini-2-_R_0_%22%20x1%3D%223.5%22%20x2%3D%2217.5%22%20y1%3D%2213.5%22%20y2%3D%2212%22%3E%3Cstop%20stop-color%3D%22%23FABC12%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.46%22%20stop-color%3D%22%23FABC12%22%20stop-opacity%3D%220%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>Gemini</strong></div><small>Adaptador de texto</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23F55036%22%20fill-rule%3D%22evenodd%22%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EGroq%3C%2Ftitle%3E%3Cpath%20d%3D%22M12.036%202c-3.853-.035-7%203-7.036%206.781-.035%203.782%203.055%206.872%206.908%206.907h2.42v-2.566h-2.292c-2.407.028-4.38-1.866-4.408-4.23-.029-2.362%201.901-4.298%204.308-4.326h.1c2.407%200%204.358%201.915%204.365%204.278v6.305c0%202.342-1.944%204.25-4.323%204.279a4.375%204.375%200%2001-3.033-1.252l-1.851%201.818A7%207%200%200012.029%2022h.092c3.803-.056%206.858-3.083%206.879-6.816v-6.5C18.907%204.963%2015.817%202%2012.036%202z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>Groq</strong></div><small>Formato compatible</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23111111%22%20fill-rule%3D%22evenodd%22%20%20viewBox%3D%220%200%2024%2024%22%20%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EElevenLabs%3C%2Ftitle%3E%3Cpath%20d%3D%22M5%200h5v24H5V0zM14%200h5v24h-5V0z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>ElevenLabs</strong></div><small>Próximamente</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%23F22F46%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ETwilio%3C%2Ftitle%3E%3Cpath%20d%3D%22M12%200C5.381-.008.008%205.352%200%2011.971V12c0%206.64%205.359%2012%2012%2012%206.64%200%2012-5.36%2012-12%200-6.641-5.36-12-12-12zm0%2020.801c-4.846.015-8.786-3.904-8.801-8.75V12c-.014-4.846%203.904-8.786%208.75-8.801H12c4.847-.014%208.786%203.904%208.801%208.75V12c.015%204.847-3.904%208.786-8.75%208.801H12zm5.44-11.76c0%201.359-1.12%202.479-2.481%202.479-1.366-.007-2.472-1.113-2.479-2.479%200-1.361%201.12-2.481%202.479-2.481%201.361%200%202.481%201.12%202.481%202.481zm0%205.919c0%201.36-1.12%202.48-2.481%202.48-1.367-.008-2.473-1.114-2.479-2.48%200-1.359%201.12-2.479%202.479-2.479%201.361-.001%202.481%201.12%202.481%202.479zm-5.919%200c0%201.36-1.12%202.48-2.479%202.48-1.368-.007-2.475-1.113-2.481-2.48%200-1.359%201.12-2.479%202.481-2.479%201.358-.001%202.479%201.12%202.479%202.479zm0-5.919c0%201.359-1.12%202.479-2.479%202.479-1.367-.007-2.475-1.112-2.481-2.479%200-1.361%201.12-2.481%202.481-2.481%201.358%200%202.479%201.12%202.479%202.481z%22%2F%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>Twilio</strong></div><small>Próximamente</small></article><article class="nx-brand-card"><div class="nx-brand-name"><img class="nx-brand-logo" src="data:image/svg+xml,%3Csvg%20fill%3D%22%234285F4%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EGoogle%20Calendar%3C%2Ftitle%3E%3Cpath%20d%3D%22M18.316%205.684H24v12.632h-5.684V5.684zM5.684%2024h12.632v-5.684H5.684V24zM18.316%205.684V0H1.895A1.894%201.894%200%200%200%200%201.895v16.421h5.684V5.684h12.632zm-7.207%206.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05%202.05%200%200%200-.832-.714%202.703%202.703%200%200%200-1.197-.257c-.6%200-1.094.156-1.481.467-.386.311-.65.671-.793%201.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33%200%20.602.088.816.264a.86.86%200%200%201%20.322.703c0%20.33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407%200%20.748.109%201.02.327.272.218.407.499.407.843%200%20.336-.129.614-.387.832s-.565.327-.924.327c-.351%200-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505%201.082.977%201.401.472.319.984.478%201.538.477a2.84%202.84%200%200%200%201.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149%200-.429-.115-.797-.344-1.105a2.067%202.067%200%200%200-.881-.689zm2.093-1.931l.602.913L15%2010.045v5.744h1.187V8.446h-.827l-2.158%201.557zM22.105%200h-3.289v5.184H24V1.895A1.894%201.894%200%200%200%2022.105%200zm-3.289%2023.5l4.684-4.684h-4.684V23.5zM0%2022.105C0%2023.152.848%2024%201.895%2024h3.289v-5.184H0v3.289z%22%2F%3E%3C%2Fsvg%3E" alt="" width="32" height="32" decoding="async"><strong>Calendar / CRM</strong></div><small>Integración prevista</small></article></div></section><section id="faq" class="nx-section nx-faq"><div><span class="nx-eyebrow">PREGUNTAS FRECUENTES</span><h2>Todo lo que necesitas saber.</h2></div><div class="stack">${[['¿Necesito saber programar?','Puedes configurar guiones y respuestas desde el panel. La conexión de un proveedor de IA requiere su clave y configuración.'],['¿Cómo conecto mi número?','El panel genera un QR para vincular un dispositivo. Este método no es la API oficial de WhatsApp y puede estar sujeto a restricciones.'],['¿Puedo usar mi propia IA?','Sí, el motor admite formatos compatibles con OpenAI, Anthropic, Gemini y APIs JSON personalizadas. Las pruebas en vivo requieren claves válidas.'],['¿Está disponible la atención 24/7?','Es el objetivo del servicio. La disponibilidad continua requiere un servidor persistente y una conexión estable, todavía pendientes de validación en producción.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="nx-final nx-contact"><div><span class="nx-eyebrow">CONOCE NEXOBOT</span><h2>Tu próxima conversación comienza aquí.</h2><p>Explora cómo se vería un asistente adaptado a tu negocio.</p><a href="#demo" class="button secondary">Probar chat interactivo</a></div><form id="nx-demo-form" class="stack"><label class="field">Sector de tu negocio<select name="sector"><option>Comercio</option><option>Inmobiliaria</option><option>Belleza</option><option>Servicios</option></select></label><label class="field">¿Qué quieres automatizar?<select name="goal"><option>Preguntas frecuentes</option><option>Información de productos</option><option>Horarios y servicios</option></select></label><button class="button primary" type="submit">Personalizar mi demostración</button><p class="small">Demostración local, sin enviar datos ni solicitar contacto.</p><p class="error" role="alert" hidden></p></form></section><a class="nx-floating-demo" href="#demo" aria-label="Abrir demostración de WhatsApp"><svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M9 36 6 43l9-3a19 19 0 1 0-6-4Z"/><path fill="currentColor" d="M17 13c-4 1-5 5-2 10 4 7 13 13 18 10 2-1 4-4 2-5l-6-3-3 3c-4-2-6-4-8-8l2-2-2-5z"/></svg></a><footer class="nx-footer">${brand}<span>© ${new Date().getFullYear()} NexoBot</span><a href="#faq">Preguntas frecuentes</a><a href="#pricing">Planes</a></footer></main></div>`
}

function authView() {
  const register = state.auth === 'register'
  return `<div class="welcome">
    <section class="intro">${brand}
      <div class="intro-copy"><div class="badge" style="margin-bottom:18px">NEXOBOT STUDIO · AUTOMATIZACIÓN</div><h1>Conversaciones que<br><span>hacen crecer tu negocio.</span></h1>
      <p>Automatiza tu atención por WhatsApp, conecta inteligencia artificial y administra tus respuestas desde un solo espacio.</p></div>
      <div class="orb-stage" aria-hidden="true">
        <div class="orbit orbit-a"></div><div class="orbit orbit-b"></div>
        <div class="orb"><div class="orb-sigil"></div></div>
        <div class="orb-chip chip-chat">◈</div><div class="orb-chip chip-ai">✧</div>
      </div>
    </section>
    <main class="auth-area"><div class="auth-card">${button("← Volver al inicio","landing","ghost")}
      <div class="switcher">${button('Iniciar sesión', 'login', register ? 'ghost' : 'selected')}${button('Crear cuenta', 'register', register ? 'selected' : 'ghost')}</div>
      <div><h2>${register ? 'Crea tu espacio de trabajo' : 'Entra a tu espacio'}</h2><p class="muted">${register ? (state.managed ? 'Confirma tu correo y coordina la activación del servicio.' : 'Te activaremos el servicio después de confirmar el pago.') : 'Configura las respuestas y administra tu conexión.'}</p></div>
      ${state.feedback ? `<p class="notice" role="status">${esc(state.feedback)}</p>` : ''}
      <form id="auth-form" class="stack">
        ${register ? '<label class="field">Nombre del negocio<input name="name" required maxlength="100" autocomplete="organization"></label>' : ''}
        <label class="field">Correo electrónico<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
        <label class="field">Contraseña<input name="password" type="password" required ${register ? 'minlength="10"' : ''} maxlength="128" autocomplete="${register ? 'new-password' : 'current-password'}"></label>
        <button class="button primary" type="submit">${register ? 'Crear cuenta' : 'Iniciar sesión'}</button>
        <p class="error" role="alert" hidden></p>
      </form>
      ${contactLink('Consultar precio y activación')}
    </div></main></div>`
}

const navInfo = { home: ['⌂', 'Resumen'], whatsapp: ['◉', 'WhatsApp'], settings: ['≡', 'Respuestas'], test: ['▷', 'Probar bot'], analytics: ['↗', 'Estadísticas'], clients: ['▦', 'Clientes'] }

function shell(content) {
  const { user, page } = state
  const pages = user.role === 'admin' ? ['clients', 'home', 'whatsapp', 'settings', 'test', 'analytics'] : ['home', 'whatsapp', 'settings', 'test', 'analytics']
  return `<div class="shell"><aside class="sidebar">${brand}
    ${user.access === 'active' ? `<nav class="nav" aria-label="Navegación principal">${pages.map(key =>
      `<button type="button" data-action="go:${key}" ${page === key ? 'class="active" aria-current="page"' : ''}><span class="icon" aria-hidden="true">${navInfo[key][0]}</span>${navInfo[key][1]}</button>`).join('')}</nav>` : ''}
    <div class="sidebar-footer">${contactLink('Contactar soporte', 'ghost')}${button('Cerrar sesión', 'logout', 'ghost')}</div>
    </aside><main class="main"><header class="row spread topbar"><div class="muted small">Espacio de trabajo</div>
    <div class="row"><span class="avatar" aria-hidden="true">${esc(user.name.slice(0, 1).toUpperCase())}</span><div class="identity"><strong>${esc(user.name)}</strong><div class="small muted">${user.role === 'admin' ? 'Administración' : 'Mi negocio'}</div></div></div></header>
    ${content}</main></div>`
}

function pending() {
  const suspended = state.user.access === 'suspended'
  return `<section class="card pending">${accessBadge(state.user.access)}
    <h2 class="heading">${suspended ? 'Tu servicio está suspendido' : 'Activa tu espacio'}</h2>
    <p class="muted">Contacta con el equipo para coordinar el pago o consultar el estado de tu cuenta. Compártele el correo <strong>${esc(state.user.email)}</strong>.</p>
    <div class="row">${contactLink('Contactar por WhatsApp', 'primary')}${button('Consultar estado', 'refresh')}</div>
    ${state.contact ? '' : '<p class="notice">El equipo todavía debe configurar su número de contacto.</p>'}</section>`
}

function home() {
  const { config, wa } = state
  return `<section class="hero"><div><span class="small" style="letter-spacing:.1em;text-transform:uppercase;color:#c7d2fe">Tu centro de automatización</span><h1>Resumen del bot</h1><p>Conecta tu número y controla cómo responde tu negocio.</p></div>${waBadge(wa.status)}</section>
    <div class="grid">
      <article class="card metric"><span class="icon">◉</span><span class="muted">WhatsApp</span><strong id="home-status">${statusLabels[wa.status]}</strong></article>
      <article class="card metric"><span class="icon">≋</span><span class="muted">Modo de respuesta</span><strong>${config.settings.mode === 'ai' ? 'Inteligencia artificial' : 'Reglas configuradas'}</strong></article>
      <article class="card metric"><span class="icon">↗</span><span class="muted">Respuestas enviadas</span><strong id="replies">${config.replies}</strong></article>
    </div>
    <h2 class="heading">Configura tu bot</h2>
    <div class="grid">
      <article class="card stack"><h3>Conecta WhatsApp</h3><p class="muted">Vincula una cuenta con el código QR.</p>${button('Abrir conexión', 'go:whatsapp')}</article>
      <article class="card stack"><h3>Prepara respuestas</h3><p class="muted">Agrega preguntas frecuentes o conecta tu proveedor de IA.</p>${button('Editar respuestas', 'go:settings')}</article>
      <article class="card stack"><h3>Ensaya una conversación</h3><p class="muted">Revisa la respuesta antes de usarla con clientes.</p>${button('Abrir simulador', 'go:test')}</article>
    </div>`
}

function whatsappView() {
  return section('Conexión de WhatsApp', 'Vincula el número que atenderá tu bot.') + `
    <div class="two"><section class="card stack">
      <div class="row spread"><h2>Cuenta vinculada</h2><div id="wa-status" aria-live="polite"></div></div>
      <div id="qr-slot"></div>
      <div class="row" id="wa-actions"></div>
    </section><section class="card stack"><h2>Cómo vincular tu número</h2>
      <ol class="steps"><li>Abre WhatsApp en tu teléfono.</li><li>Ve a <strong>Dispositivos vinculados</strong> y toca <strong>Vincular un dispositivo</strong>.</li><li>Escanea el código de esta pantalla.</li></ol>
      <p class="muted small">Puedes pausar las respuestas y mantener la conexión activa.</p></section></div>`
}

function updateWhatsApp() {
  const nodes = [document.querySelector('#wa-status'), document.querySelector('#qr-slot'), document.querySelector('#wa-actions')]
  if (!nodes[0]) {
    const status = document.querySelector('#home-status')
    if (status) status.textContent = statusLabels[state.wa.status]
    const hero = document.querySelector('.hero .badge')
    if (hero && hero.outerHTML !== waBadge(state.wa.status)) hero.outerHTML = waBadge(state.wa.status)
    return
  }
  const { status, qr } = state.wa
  const connect = ['offline', 'expired', 'error'].includes(status)
  const parts = [
    waBadge(status),
    qr && /^data:image\/png;base64,[\w+/=]+$/.test(qr) ? `<img class="qr" alt="Código QR para vincular WhatsApp" src="${qr}">` :
      `<div class="empty-qr muted">${status === 'connected' ? 'WhatsApp vinculado.' : 'El código QR aparecerá en este espacio.'}</div>`,
    connect ? button('Generar código QR', 'wa:connect', 'primary') :
      button(state.config.enabled ? 'Pausar respuestas' : 'Reanudar respuestas', state.config.enabled ? 'wa:pause' : 'wa:enable', 'primary') + button('Cerrar conexión', 'wa:stop'),
  ]
  nodes.forEach((node, i) => {
    if (!node.querySelector(':disabled') && node.innerHTML !== parts[i]) node.innerHTML = parts[i]
  })
}

function field(label, name, value, { area = false, type = 'text', hint = '', max = 1500, required = false } = {}) {
  const attrs = `aria-label="${esc(label)}" name="${name}" maxlength="${max}"${required ? ' required' : ''}`
  return `<label class="field">${label}${area ? `<textarea ${attrs}>${esc(value)}</textarea>` : `<input ${attrs} type="${type}" value="${esc(value)}" autocomplete="off">`}${hint ? `<small>${hint}</small>` : ''}</label>`
}

function ruleRow(rule) {
  return `<div class="rule stack" data-rule>${field('Preguntas o palabras clave', 'question', rule.question, { required: true, max: 300 })}${field('Respuesta', 'answer', rule.answer, { area: true, required: true })}
    <div>${button('Eliminar regla', 'remove-rule', 'ghost danger')}</div></div>`
}

function settingsView() {
  const { settings: s, hasKey } = state.config
  return section('Respuestas del bot', 'Define qué contesta tu bot y cómo elige cada respuesta.') + `
    <form id="settings-form" class="stack"><div class="two"><div class="stack">
      <section class="card stack"><h2>Modo de respuesta</h2><div class="mode">
        <label><input type="radio" name="mode" value="scripts" ${s.mode === 'scripts' ? 'checked' : ''}> <strong>Guiones</strong><div class="muted small">Envía la respuesta que escribiste.</div></label>
        <label><input type="radio" name="mode" value="ai" ${s.mode === 'ai' ? 'checked' : ''}> <strong>Modo IA</strong><div class="muted small">Redacta usando tus reglas e instrucciones.</div></label></div></section>
      <section class="card stack"><div class="row spread"><h2>Reglas</h2>${button('+ Agregar regla', 'add-rule')}</div>
        <p class="muted small">Separa con comas las formas en que un cliente puede hacer la misma pregunta.</p>
        <div class="stack" id="rules">${s.rules.map(ruleRow).join('')}</div>
        ${field('Respuesta de respaldo', 'fallback', s.fallback, { required: true, area: true })}</section></div>
      <section class="card stack" id="provider-panel" ${s.mode === 'ai' ? '' : 'hidden'}>
        <h2>Proveedor de IA</h2>
        <label class="field">Formato de la API<select name="provider">${[
          ['compatible', 'Compatible con OpenAI Chat Completions'], ['anthropic', 'Anthropic Messages'], ['gemini', 'Google Gemini'], ['custom', 'API JSON personalizada'],
        ].map(([id, label]) => `<option value="${id}" ${s.provider === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        ${field('URL HTTPS del endpoint', 'endpoint', s.endpoint, { max: 550, hint: 'Pega la URL completa que recibe las solicitudes del modelo.' })}
        ${field('Modelo', 'model', s.model, { max: 160, hint: 'En Gemini, incluye el mismo modelo en la URL.' })}
        ${field(hasKey ? 'Reemplazar clave de API' : 'Clave de API', 'key', '', { type: 'password', max: 1024, hint: hasKey ? 'Hay una clave guardada para este endpoint.' : 'La clave se guarda cifrada.' })}
        ${hasKey ? '<label class="muted small"><input type="checkbox" name="removeKey"> Borrar clave al guardar (elige Guiones)</label>' : ''}
        <div id="custom-fields" class="stack" ${s.provider === 'custom' ? '' : 'hidden'}>
          ${field('Plantilla JSON de la solicitud', 'customBody', s.customBody, { max: 6000, area: true, hint: 'Usa {{model}}, {{system}} y {{message}} dentro de valores de texto.' })}
          ${field('Cabecera de autenticación', 'authHeader', s.authHeader ?? 'Authorization', { max: 64 })}
          ${field('Prefijo de la clave', 'authPrefix', s.authPrefix ?? 'Bearer', { max: 50, hint: 'Déjalo vacío si la API pide solo la clave.' })}
        </div>
        ${field('Ruta de la respuesta JSON', 'responsePath', s.responsePath, { max: 150, hint: 'Aplica a OpenAI y a las APIs JSON personalizadas.' })}
        ${field('Instrucciones y datos del negocio', 'instructions', s.instructions, { area: true, max: 6000, hint: 'Agrega el tono, los servicios, los precios y cuándo derivar a una persona.' })}
      </section></div>
      <div class="row"><button class="button primary">Guardar respuestas</button>${button('Abrir simulador', 'go:test')}</div>
      <p class="error" role="alert" hidden></p>
    </form>`
}

function testView() {
  return section('Simulador', 'Envía una pregunta de prueba con la configuración guardada. El mensaje se queda en el simulador.') +
    `<section class="card stack"><form id="test-form" class="stack">${field('Mensaje del cliente', 'message', '', { area: true, max: 4000, required: true })}
    <div><button class="button primary">Probar respuesta</button></div><p class="error" role="alert" hidden></p></form>
    <div class="stack" id="test-result" aria-live="polite"></div></section>`
}

function analyticsView() {
 const a=state.analytics; const max=Math.max(1,...a.days.map(d=>d.total));
 return section('Estadísticas','Actividad de respuestas de tu negocio durante los últimos siete días (UTC).') + `<div class="grid"><article class="card metric"><span class="muted">Respuestas acumuladas</span><strong>${a.total}</strong></article><article class="card metric"><span class="muted">Últimos siete días</span><strong>${a.days.reduce((s,d)=>s+d.total,0)}</strong></article><article class="card metric"><span class="muted">Días con actividad</span><strong>${a.days.filter(d=>d.total>0).length}</strong></article></div><section class="card stack heading"><h2>Respuestas por día</h2><div class="table-wrap"><table><thead><tr><th>Fecha UTC</th><th>Actividad</th><th>Respuestas</th></tr></thead><tbody>${a.days.map(d=>`<tr><td>${esc(d.day)}</td><td><meter min="0" max="${max}" value="${d.total}">${d.total}</meter></td><td>${d.total}</td></tr>`).join('')}</tbody></table></div><p class="muted small">El seguimiento diario comienza con esta versión. No incluye mensajes del simulador ni inventa datos históricos.</p></section>`
}
function clientsView() {
  return section('Clientes', 'Activa el acceso después de confirmar el pago por tu cuenta.') + `
    <div class="grid client-metrics">${[['pending','Pendientes'],['active','Activos'],['suspended','Suspendidos']].map(([key,label]) =>
      `<article class="card metric"><span class="muted">${label}</span><strong>${state.clients.filter(client => client.access === key).length}</strong></article>`).join('')}</div>
    <section class="card stack"><div class="row spread"><h2>Cuentas registradas</h2>${button('Actualizar', 'go:clients')}</div>
    ${state.clients.length ? `<div class="table-wrap"><table><thead><tr><th>Negocio</th><th>Estado</th><th>Respuestas</th><th>Motor habilitado</th><th>Acción</th></tr></thead><tbody>
    ${state.clients.map(client => `<tr><td class="identity"><strong>${esc(client.name)}</strong><br><span class="small muted">${esc(client.email)}</span></td>
    <td>${accessBadge(client.access)}</td><td>${Number(client.replies||0)}</td><td>${client.enabled?'Sí':'No'}</td><td>${client.access === 'active' ? button('Suspender', 'client:' + client.id + ':suspended', 'secondary danger') :
      button('Activar servicio', 'client:' + client.id + ':active', 'primary')}</td></tr>`).join('')}</tbody></table></div>` :
      `<p class="muted">${state.managed ? 'Las cuentas aparecen aquí cuando el cliente confirma su correo e inicia sesión por primera vez.' : 'Las cuentas aparecerán aquí cuando tus clientes se registren.'}</p>`}</section>`
}


let nxObserver;
let nxFrame=new WeakMap();
let nxWallpaperObserver;
function mountWallpaper(root){
 nxWallpaperObserver?.disconnect();
 const layer=document.createElement('div');
 layer.className='nx-wallpaper-layer';
 layer.setAttribute('aria-hidden','true');
 root.prepend(layer);
 const sync=()=>{
  const width=parseFloat(getComputedStyle(layer).getPropertyValue('--nx-tile-width'))||460;
  const tileHeight=width*1294/736;
  const count=Math.ceil(root.getBoundingClientRect().height/tileHeight)+1;
  while(layer.children.length<count){const row=document.createElement('div');row.className='nx-wallpaper-row';layer.appendChild(row);}
  while(layer.children.length>count)layer.lastElementChild.remove();
 };
 sync();
 if('ResizeObserver' in window){nxWallpaperObserver=new ResizeObserver(sync);nxWallpaperObserver.observe(root);}
}
let nxImpactCleanup;
function initImpact(root, reduce){
 nxImpactCleanup?.();
 const section=root.querySelector('#impact');if(!section)return;
 const scenes=[{name:'Comercio local',v:100,m:3,p:60},{name:'Centro de servicios',v:180,m:4,p:70},{name:'Tienda en línea',v:250,m:2,p:56},{name:'Negocio en crecimiento',v:320,m:5,p:80}];
 const get=id=>section.querySelector('#'+id);
 const pause=get('nx-impact-pause'),next=get('nx-impact-next'),progress=get('nx-impact-progress-fill');
 let index=0,timer=null,observer=null,visible=false,paused=reduce,started=false;
 const frames=new Map();const values=new Map();
 const setNumber=(id,target,suffix='',decimals=0)=>{
  const el=get(id);cancelAnimationFrame(frames.get(id));const from=values.get(id)??(parseFloat(el.textContent)||0);
  const start=performance.now(),duration=reduce?0:850;
  const tick=now=>{if(!el.isConnected)return;const t=duration?Math.min(1,(now-start)/duration):1;const v=from+(target-from)*(1-Math.pow(1-t,3));values.set(id,v);el.textContent=Number(v.toFixed(decimals)).toLocaleString('es-DO',{maximumFractionDigits:decimals})+suffix;if(t<1)frames.set(id,requestAnimationFrame(tick));};
  if(duration)frames.set(id,requestAnimationFrame(tick));else tick(start);
 };
 const show=()=>{const s=scenes[index];const count=s.v*s.p/100,hours=count*s.m/60;get('nx-impact-name').textContent=s.name;get('nx-impact-step').textContent='0'+(index+1)+' / 04';setNumber('nx-volume-out',s.v);setNumber('nx-minutes-out',s.m);setNumber('nx-percent-out',s.p,'%');setNumber('nx-messages',count);setNumber('nx-hours',hours,'',1);setNumber('nx-month',hours*30,'',1);get('nx-impact-bar').style.width=s.p+'%';};
 const stop=()=>{clearInterval(timer);timer=null;progress.classList.remove('nx-progress-running');};
 const pulse=()=>{progress.classList.remove('nx-progress-running');void progress.offsetWidth;progress.classList.add('nx-progress-running');};
 const start=()=>{if(timer||paused||!visible||document.hidden)return;pulse();timer=setInterval(()=>{index=(index+1)%scenes.length;show();pulse();},4000);};
 const updatePause=()=>{pause.textContent=paused?'▶ Reproducir':'Ⅱ Pausar';pause.setAttribute('aria-pressed',String(paused));get('nx-impact-status').textContent=paused?'Demostración pausada':'Demostración automática';};
 pause.addEventListener('click',()=>{paused=!paused;updatePause();if(paused)stop();else start();});
 next.addEventListener('click',()=>{index=(index+1)%scenes.length;show();stop();start();});
 const onVisible=()=>{if(document.hidden)stop();else start();};document.addEventListener('visibilitychange',onVisible);
 const activate=()=>{visible=true;section.classList.add('nx-impact-entered');if(!started){started=true;if(!reduce){['nx-volume-out','nx-minutes-out','nx-percent-out','nx-messages','nx-hours','nx-month'].forEach(id=>get(id).textContent='0');}show();}start();};
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)activate();else{visible=false;stop();}}},{threshold:.12});observer.observe(section);}else activate();
 updatePause();
 if(!reduce&&matchMedia('(hover: hover) and (pointer: fine)').matches){section.querySelectorAll('.nx-numbers article').forEach(card=>{card.addEventListener('pointermove',e=>{const rect=card.getBoundingClientRect();card.style.setProperty('--rx',((.5-(e.clientY-rect.top)/rect.height)*13).toFixed(1)+'deg');card.style.setProperty('--ry',(((e.clientX-rect.left)/rect.width-.5)*16).toFixed(1)+'deg');});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry');});});}
 nxImpactCleanup=()=>{stop();observer?.disconnect();document.removeEventListener('visibilitychange',onVisible);frames.forEach(id=>cancelAnimationFrame(id));};
}

function initMarketing(){
 nxObserver?.disconnect();
 const root=app.querySelector('.nx-site'); if(!root)return;
 mountWallpaper(root);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 initImpact(root,reduce);
 const sections=root.querySelectorAll('.nx-section,.nx-provider,.nx-final');
 if(!reduce && 'IntersectionObserver' in window){
 nxObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('nx-visible');nxObserver.unobserve(entry.target);}}},{threshold:.08});
 sections.forEach(n=>{if(n.getBoundingClientRect().top>innerHeight+50)n.classList.add('nx-reveal');nxObserver.observe(n);});
 }
}

function render() {
  nxImpactCleanup?.();
  nxObserver?.disconnect();
  nxWallpaperObserver?.disconnect();
  if (!state.user) { app.innerHTML = state.showAuth ? authView() : landingView(); initMarketing(); return }
  const pages = { home, whatsapp: whatsappView, settings: settingsView, test: testView, analytics: analyticsView, clients: clientsView }
  app.innerHTML = shell(state.user.access === 'active' ? pages[state.page]() : pending())
  updateWhatsApp()
}

async function loadSession() {
  const { user, contact, managed } = await api('session')
  Object.assign(state, { user, contact, managed, config: null, wa: { status: 'offline' }, clients: [] })
  if (user?.access === 'active') await navigate(user.role === 'admin' ? 'clients' : 'home')
  else render()
}

async function navigate(page) {
  if (dirty && page !== 'settings' && !window.confirm('¿Salir sin guardar los cambios?')) return
  if (dirty && page === 'settings') return
  const revision = ++view
  const result = page === 'clients' ? { clients: await api('accounts') } : page === 'analytics' ? { analytics: await api('analytics') } : {
    config: await api('config'), wa: await api('whatsapp'),
  }
  if (revision !== view) return
  Object.assign(state, result, { page })
  dirty = false
  render()
}

app.addEventListener('input', event => { if (event.target.form?.id === 'settings-form') dirty = true })
app.addEventListener('change', event => {
  if (event.target.name === 'provider') document.querySelector('#custom-fields').hidden = event.target.value !== 'custom'
  if (event.target.name === 'mode') document.querySelector('#provider-panel').hidden = event.target.value !== 'ai'
})

app.addEventListener('click', async event => {
  const target = event.target.closest('button[data-action]')
  if (!target) return
  const [action, value, arg] = target.dataset.action.split(':')
  target.disabled = true
  try {
    if (action === 'marketing-example') { state.marketingExample = Number(value); state.marketingGoal = ''; render(); document.querySelector('#demo')?.scrollIntoView({block:'nearest'}); document.querySelector('[data-action="marketing-example:'+value+'"]')?.focus({preventScroll:true}) }
    if (action === 'access') { state.showAuth = true; state.auth = value; render() }
    if (action === 'landing') { state.showAuth = false; render() }
    if (action === 'login' || action === 'register') { state.auth = action; state.feedback = ''; render() }
    if (action === 'go') await navigate(value)
    if (action === 'refresh') await loadSession()
    if (action === 'logout') {
      if (dirty && !window.confirm('¿Cerrar sesión sin guardar los cambios?')) return
      ++view
      await api('logout', {})
      state.auth = 'login'
      state.showAuth = false
      dirty = false
      await loadSession()
    }
    if (action === 'client') {
      await api('accounts', { id: Number(value), access: arg })
      await navigate('clients')
      notify(arg === 'active' ? 'Servicio activado.' : 'Cuenta suspendida.')
    }
    if (action === 'wa') {
      state.wa = await api('whatsapp', { action: value })
      state.config = await api('config')
      if (value === 'pause' || value === 'enable') notify(value === 'pause' ? 'Respuestas pausadas.' : 'Respuestas activadas.')
    }
    if (action === 'add-rule') {
      const rules = document.querySelector('#rules')
      if (rules.children.length >= 40) throw new Error('El límite es de 40 reglas.')
      rules.insertAdjacentHTML('beforeend', ruleRow({}))
      dirty = true
      rules.lastElementChild.querySelector('input').focus()
    }
    if (action === 'remove-rule') { target.closest('[data-rule]').remove(); dirty = true }
  } catch (error) { notify(error.message, true) }
  finally { target.disabled = false; if (action === 'wa') updateWhatsApp() }
})

app.addEventListener('submit', async event => {
  event.preventDefault()
  const form = event.target
  if(form.id==='nx-demo-form'){const fields=new FormData(form);state.marketingExample=['Comercio','Inmobiliaria','Belleza','Servicios'].indexOf(fields.get('sector'));if(state.marketingExample<0)state.marketingExample=0;const goals={'Preguntas frecuentes':'¿Cómo funciona su servicio?','Información de productos':'¿Qué opciones ofrecen?','Horarios y servicios':'¿Cuál es su horario de atención?'};state.marketingGoal=goals[fields.get('goal')];render();document.querySelector('#demo')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  const submit = form.querySelector('button[type=submit], button:not([type])')
  const errorBox = form.querySelector('.error')
  const fields = Object.fromEntries(new FormData(form))
  submit.disabled = true
  errorBox.hidden = true
  try {
    if (form.id === 'auth-form') {
      const result = await api(state.auth, fields)
      if (result.confirmationRequired) {
        state.feedback = 'Revisa tu bandeja de entrada y confirma el correo. Después vuelve para iniciar sesión.'
        state.auth = 'login'
        render()
      } else {
        state.feedback = ''
        await loadSession()
      }
    }
    if (form.id === 'settings-form') {
      const { key, removeKey, ...settings } = fields
      delete settings.question
      delete settings.answer
      settings.rules = [...form.querySelectorAll('[data-rule]')].map(row => ({
        question: row.querySelector('[name="question"]').value, answer: row.querySelector('[name="answer"]').value,
      }))
      await api('config', { settings, key, removeKey: !!removeKey })
      dirty = false
      await navigate('settings')
      notify('Respuestas guardadas.')
    }
    if (form.id === 'test-form') {
      const out = document.querySelector('#test-result')
      out.textContent = 'Preparando respuesta…'
      try {
        const result = await api('test', { message: fields.message })
        out.innerHTML = `<p class="badge good">${esc(result.source)}</p><div class="bubble">${esc(result.text)}</div>`
      } catch (error) { out.textContent = ''; throw error }
    }
  } catch (error) { errorBox.textContent = error.message; errorBox.hidden = false }
  finally { submit.disabled = false }
})

setInterval(async () => {
  if (!state.user || state.user.access !== 'active' || !['whatsapp', 'home'].includes(state.page) || document.hidden || polling) return
  const revision = view
  polling = true
  try {
    const status = await api('whatsapp')
    if (view !== revision) return
    state.wa = status
    updateWhatsApp()
    if (state.page === 'home') {
      const config = await api('config')
      const count = document.querySelector('#replies')
      if (view === revision && count) count.textContent = config.replies
    }
  } catch { /* A transient network problem may recover on the next poll. */ }
  finally { polling = false }
}, 2200)

loadSession().catch(error => { app.innerHTML = `<p class="loading error">${esc(error.message)}. Recarga la página para intentar de nuevo.</p>` })
