# Flowtech.mx

Página de Flowtech, agentes de IA para WhatsApp. React con Vite; las solicitudes de contacto se guardan en Supabase y avisan por Telegram.

## Correrla en tu computadora

Necesitas Node 22.

```bash
npm install
cp .env.example .env   # llena los valores
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas |
| `npm run build` | Versión para publicar, en `dist/` |
| `npm run preview` | Muestra la versión compilada |

## Variables (`.env`)

Todo lo que empieza con `VITE_` queda publicado: **nunca pongas claves secretas**.

| Variable | Para qué |
|---|---|
| `VITE_SUPABASE_URL` | Dirección del proyecto de Supabase |
| `VITE_SUPABASE_CLAVE_PUBLICA` | Clave publishable |
| `VITE_TURNSTILE_CLAVE_SITIO` | Clave de sitio de Turnstile |
| `VITE_WHATSAPP` | Número con lada, solo dígitos. Opcional |
| `VITE_URL_SITIO` | Dirección publicada, con `https://`. Para la imagen al compartir |

Los secretos del servidor van solo en Supabase (Edge Functions → Secrets): `TURNSTILE_CLAVE_SECRETA`, `SAL_HUELLA`, `ORIGENES_PERMITIDOS`, `TELEGRAM_TOKEN` y `TELEGRAM_CHAT_ID`.

## Antes de publicar

El formulario no aparece en la versión compilada mientras falten `RESPONSABLE` o `CONTACTO` en `src/nucleo/modelos/AvisoPrivacidad.js`. Si cambias el texto del aviso, cambia también `VERSION` y vuelve a publicar la función y la página.

Si cambias de proyecto de Supabase, actualiza su dirección en `public/_headers`.

## Carpetas

`src/nucleo` (reglas), `src/infraestructura` (servicios de fuera), `src/interfaz` (pantalla), `supabase/` (migraciones y función), `pruebas/` y `referencia/` (diseño aprobado). Las reglas de trabajo están en `AGENTS.md`.

Dos animaciones son de [LottieFiles](https://lottiefiles.com/page/license); el detalle está en `referencia/LEEME.txt`.
