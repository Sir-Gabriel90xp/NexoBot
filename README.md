# NexoBot

Panel comercial independiente para conectar WhatsApp y administrar respuestas automáticas por negocio. Incluye acceso por correo y contraseña, activación manual, vinculación por QR, guiones, IA y un simulador. El bot responde mensajes entrantes de texto en chats individuales.

## Abrir en VS Code

Requisito local: Node.js 24 y npm. Descomprime el ZIP y abre la carpeta NexoBot. En PowerShell, desde la terminal de VS Code:

```powershell
Copy-Item .env.example .env
npm ci
npm test
npm start
```

Antes del primer inicio, completa el archivo .env. En ADMIN_EMAIL y ADMIN_PASSWORD, escribe tu correo y una contraseña de al menos 10 caracteres. En modo local, esos campos crean la primera cuenta administrativa al arrancar. Si usas el modo Supabase de la plantilla, solo necesitas ADMIN_EMAIL como identificador y debes registrar ese correo en la pantalla Crear cuenta. En CONTACT_WHATSAPP, coloca tu número con el código de país y solo dígitos, por ejemplo, 18095550123. Para abrir el panel, ve a http://127.0.0.1:3080.

## Flujo de compra y activación

1. El cliente crea su cuenta y pulsa **Contactar por WhatsApp** para coordinar el pago contigo.
2. Cuando confirmes el pago, entra a **Clientes** y pulsa **Activar servicio**.
3. El cliente consulta el estado de su cuenta e ingresa a su espacio.
4. En **Respuestas**, edita el saludo, los horarios y el mensaje de respaldo. Los ejemplos iniciales son editables.
5. En **Probar bot**, revisa cómo responde con la configuración guardada.
6. En **WhatsApp**, genera el QR y escanéalo desde **Dispositivos vinculados** en el teléfono del negocio.

La suspensión detiene la conexión del cliente y bloquea el acceso al panel. La activación posterior permite volver a conectar. **Pausar respuestas** mantiene la conexión. **Cerrar conexión** cierra la sesión del servidor y conserva las credenciales locales para retomarla. El cliente puede revocar el dispositivo desde el teléfono.

## Modos de respuesta

- **Guiones.** Las variantes se separan con comas. La búsqueda ignora mayúsculas, tildes y puntuación. Las opciones numéricas completas, como 1, se comparan con el mensaje completo.
- **Modo IA.** El bot envía al proveedor el texto recibido, las reglas y las instrucciones del negocio. Si la API falla durante la conversación, aplica el guion o la respuesta de respaldo. El simulador muestra el error del proveedor para que puedas corregir la configuración.

Para IA, selecciona el formato, pega el endpoint HTTPS público completo, indica el modelo y agrega su clave. El formato compatible admite servicios de Chat Completions. Anthropic Messages y Google Gemini tienen adaptadores propios. Para Gemini, la URL debe incluir el identificador de modelo y la operación generateContent.

**API JSON personalizada.** Admite endpoints HTTPS que reciben POST con JSON y autenticación por cabecera. Configura la plantilla de solicitud, la cabecera (Authorization, api-key o una cabecera X-), su prefijo opcional y la ruta al texto de respuesta. La plantilla sustituye variables dentro de valores de texto.

```json
{
  "model": "{{model}}",
  "instruction": "{{system}}",
  "input": "{{message}}"
}
```

Si el proveedor devuelve {"data":{"answer":"Hola"}}, configura la ruta data.answer. OAuth interactivo, respuestas en streaming y protocolos distintos de JSON requieren otro adaptador.

## Ejecutar en un servidor

El proyecto incluye un contenedor de Node.js 24 y un servicio Compose con un volumen persistente. Está diseñado para una sola instancia detrás de un proxy HTTPS. Usa un VPS o un servicio con procesos persistentes y salida HTTPS/WebSocket. Completa .env con credenciales propias y COOKIE_SECURE=true antes de abrir el acceso en Internet.

```sh
docker compose up -d --build
docker compose ps
```

El servicio escucha en 127.0.0.1:3080 del servidor. Configura el proxy HTTPS para dirigir el dominio a ese puerto. La ruta /health comprueba el acceso a SQLite.

Respalda el volumen completo con el servicio detenido para obtener una copia consistente de SQLite, master.key y las credenciales de WhatsApp. Guarda la copia cifrada y fuera del servidor. Recupera el volumen completo antes de volver a arrancar. La clave master.key es necesaria para recuperar las claves de IA. Protege todo el volumen, porque también contiene las credenciales de dispositivos vinculados.

## Alcance de esta entrega

La vinculación por QR usa Baileys. Su comprobación de extremo a extremo necesita una cuenta real y conectividad con WhatsApp. Para validar IA en directo, registra una clave válida de tu proveedor y ejecuta una prueba desde el simulador. Antes de ofrecer acceso comercial, valida que el mecanismo de vinculación cumpla las condiciones de WhatsApp aplicables a tu servicio.

El cobro se coordina contigo. La activación es manual y esta entrega no incluye cobro automático ni vencimiento de suscripciones. 

## Acceso con Supabase Auth

La plantilla .env.example tiene el modo Supabase y la clave publicable del proyecto NexoBot. Un .env existente conserva sus propios valores al actualizar el código. Para activar Supabase con un .env anterior, copia AUTH_MODE, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY y APP_URL desde la plantilla. Conserva tu ADMIN_EMAIL y CONTACT_WHATSAPP. En este modo, la contraseña se elige en **Crear cuenta** y se administra en Supabase.

En **Crear cuenta**, registra el correo configurado como ADMIN_EMAIL, abre el enlace de confirmación y después inicia sesión. Solo el correo verificado configurado como administrador recibe ese permiso. Cada cliente debe confirmar su correo e iniciar sesión una primera vez para aparecer en **Clientes**, donde puedes activar o suspender el acceso. En **Authentication → Users**, Supabase muestra las altas y el estado de confirmación.

Configura APP_URL y los destinos permitidos en [URL Configuration](https://supabase.com/dashboard/project/fnbowyceocnaknwzoczi/auth/url-configuration). Agrega http://127.0.0.1:3080 como destino de desarrollo y usa la URL HTTPS real en producción. El servicio de correo integrado de Supabase es para pruebas. Para confirmar correos de clientes externos, configura [SMTP propio](https://supabase.com/docs/guides/auth/auth-smtp).

Las cuentas, guiones y sesiones de WhatsApp existentes permanecen en el volumen SQLite. El primer acceso por Supabase asocia un correo confirmado con un registro local del mismo correo. La contraseña local anterior queda disponible en modo local. Después de cambiar de modo debes iniciar sesión nuevamente. Para probar en local sin correo, configura AUTH_MODE=local y ADMIN_PASSWORD.
