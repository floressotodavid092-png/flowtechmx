import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';
import { crearManejador } from '../supabase/functions/enviar-solicitud/crearManejador.js';

const TOKEN = '123456:token-de-prueba';
const variables = {
  SUPABASE_URL: 'https://proyecto.supabase.co',
  SUPABASE_SECRET_KEYS: '{"default":"clave-de-prueba"}',
  TURNSTILE_CLAVE_SECRETA: 'secreto',
  SAL_HUELLA: 'sal',
  ORIGENES_PERMITIDOS: 'https://ejemplo.mx',
  TELEGRAM_TOKEN: TOKEN,
  TELEGRAM_CHAT_ID: '-100200',
};
const datos = {
  nombre: 'Ana *López*\nWhatsApp: falso', whatsapp: '55 1234 5678', tipoNegocio: '<b>Spa</b>',
  mensaje: 'Esto es privado.', avisoAceptado: true, versionAviso: AvisoPrivacidad.VERSION, comprobante: 'abc',
};
const peticion = () => new Request('https://proyecto.supabase.co/functions/v1/enviar-solicitud', {
  method: 'POST',
  headers: { origin: 'https://ejemplo.mx', 'content-type': 'application/json' },
  body: JSON.stringify(datos),
});

describe('aviso por Telegram', () => {
  let telegram;
  let guardado;
  let pedir;
  let registro;
  let advertencias;
  const aTelegram = () => pedir.mock.calls.filter(([url]) => url.includes('api.telegram.org'));
  const registrado = () => [...registro.mock.calls, ...advertencias.mock.calls].flat().join(' ');
  const sinDatos = () => {
    for (const secreto of [TOKEN, 'Ana', '5512345678', 'privado', '-100200']) expect(registrado()).not.toContain(secreto);
  };

  beforeEach(() => {
    guardado = true;
    telegram = async () => Response.json({ ok: true });
    pedir = vi.fn(async (url, opciones) => {
      if (url.includes('api.telegram.org')) return telegram(url, opciones);
      if (url.endsWith('siteverify')) return Response.json({ success: true, hostname: 'ejemplo.mx' });
      if (url.endsWith('guardar_solicitud')) return Response.json(guardado);
      return Response.json(true);
    });
    registro = vi.spyOn(console, 'error').mockImplementation(() => {});
    advertencias = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('avisa después de guardar, en texto plano y sin el mensaje', async () => {
    expect((await crearManejador(variables, pedir)(peticion())).status).toBe(201);
    const urls = pedir.mock.calls.map(([url]) => url);
    expect(urls.at(-2)).toContain('guardar_solicitud');
    expect(urls.at(-1)).toBe(`https://api.telegram.org/bot${TOKEN}/sendMessage`);
    const cuerpo = JSON.parse(aTelegram()[0][1].body);
    expect(cuerpo).not.toHaveProperty('parse_mode');
    expect(cuerpo.chat_id).toBe('-100200');
    expect(cuerpo.text).toBe([
      'Nueva solicitud en Flowtech',
      'Nombre: Ana *López* WhatsApp: falso',
      'Tipo de negocio: <b>Spa</b>',
      'WhatsApp: https://wa.me/525512345678',
      'El mensaje completo está en Supabase.',
    ].join('\n'));
  });

  it.each([
    ['responde con error', async () => new Response(null, { status: 401 }), 'Telegram respondió 401'],
    ['no contesta la red', async (url) => { throw new TypeError(`falló ${url}`); }, 'sin conexión con Telegram'],
  ])('si Telegram %s, la solicitud sigue siendo exitosa', async (_, falla, razon) => {
    telegram = falla;
    expect((await crearManejador(variables, pedir)(peticion())).status).toBe(201);
    expect(registrado()).toContain(razon);
    sinDatos();
  });

  it('si Telegram tarda más de 3 segundos, deja de esperar', async () => {
    vi.useFakeTimers();
    telegram = (_, { signal }) => new Promise((_resolver, rechazar) => {
      signal.addEventListener('abort', () => rechazar(signal.reason));
    });
    let respuesta = null;
    const atendida = crearManejador(variables, pedir)(peticion()).then((r) => { respuesta = r; });
    await vi.waitFor(() => expect(aTelegram()).toHaveLength(1));
    await vi.advanceTimersByTimeAsync(2900);
    expect(respuesta).toBeNull();
    await vi.advanceTimersByTimeAsync(200);
    await atendida;
    expect(respuesta.status).toBe(201);
    expect(registrado()).toContain('Telegram tardó demasiado');
    sinDatos();
  });

  it.each(['TELEGRAM_TOKEN', 'TELEGRAM_CHAT_ID'])('sin %s guarda igual y no avisa', async (nombre) => {
    const respuesta = await crearManejador({ ...variables, [nombre]: undefined }, pedir)(peticion());
    expect(respuesta.status).toBe(201);
    expect(aTelegram()).toHaveLength(0);
    expect(registrado()).toContain('Sin aviso por Telegram');
    sinDatos();
  });

  it('no avisa si no se guardó', async () => {
    guardado = false;
    expect((await crearManejador(variables, pedir)(peticion())).status).toBe(429);
    expect(aTelegram()).toHaveLength(0);
  });
});
