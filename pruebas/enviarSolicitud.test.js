import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';
import { crearManejador } from '../supabase/functions/enviar-solicitud/crearManejador.js';

const ORIGEN = 'https://ejemplo.mx';
const variables = {
  SUPABASE_URL: 'https://proyecto.supabase.co',
  SUPABASE_SECRET_KEYS: '{"default":"clave-de-prueba"}',
  TURNSTILE_CLAVE_SECRETA: 'secreto-de-prueba',
  SAL_HUELLA: 'sal-de-prueba',
  ORIGENES_PERMITIDOS: `${ORIGEN}, http://localhost:5173/`,
};
const datos = {
  nombre: 'Ana', whatsapp: '+52 1 55 1234 5678', tipoNegocio: 'Spa', mensaje: 'Quiero citas.',
  avisoAceptado: true, versionAviso: AvisoPrivacidad.VERSION, comprobante: 'abc',
};

const peticion = ({ cuerpo = datos, origen = ORIGEN, metodo = 'POST', encabezados = {} } = {}) =>
  new Request('https://proyecto.supabase.co/functions/v1/enviar-solicitud', {
    method: metodo,
    headers: { origin: origen, 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.7', ...encabezados },
    body: metodo === 'POST' ? (typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)) : undefined,
  });

describe('función enviar-solicitud', () => {
  let permitido;
  let retoBueno;
  let guardado;
  let dominio;
  let pedir;
  const llamadas = () => pedir.mock.calls.map(([url]) => url.split('/').at(-1));
  const cuerpoDe = (nombre) => JSON.parse(pedir.mock.calls.find(([url]) => url.endsWith(nombre))[1].body);
  const atender = (opciones) => crearManejador(variables, pedir)(peticion(opciones));

  beforeEach(() => {
    [permitido, retoBueno, guardado, dominio] = [true, true, true, 'ejemplo.mx'];
    pedir = vi.fn(async (url) => {
      if (url.endsWith('permitir_intento')) return Response.json(permitido);
      if (url.endsWith('siteverify')) return Response.json({ success: retoBueno, hostname: dominio });
      return Response.json(guardado);
    });
  });

  it('revisa en orden y guarda el número limpio y el aviso aceptado', async () => {
    const respuesta = await atender();
    expect(respuesta.status).toBe(201);
    expect(respuesta.headers.get('access-control-allow-origin')).toBe(ORIGEN);
    expect(llamadas()).toEqual(['permitir_intento', 'siteverify', 'guardar_solicitud']);
    expect(cuerpoDe('guardar_solicitud')).toMatchObject({
      p_whatsapp: '5512345678', p_aviso_aceptado: true, p_version_aviso: AvisoPrivacidad.VERSION,
    });
  });

  it('nunca manda la IP a la base, solo su huella', async () => {
    await atender();
    expect(cuerpoDe('permitir_intento').p_huella).toMatch(/^[0-9a-f]{64}$/);
  });

  it.each(['SUPABASE_URL', 'SUPABASE_SECRET_KEYS', 'TURNSTILE_CLAVE_SECRETA', 'SAL_HUELLA', 'ORIGENES_PERMITIDOS'])(
    'sin %s rechaza el envío sin llamar a nadie',
    async (nombre) => {
      const registro = vi.spyOn(console, 'error').mockImplementation(() => {});
      const respuesta = await crearManejador({ ...variables, [nombre]: '' }, pedir)(peticion());
      expect(respuesta.status).toBe(503);
      expect(pedir).not.toHaveBeenCalled();
      expect(registro).toHaveBeenCalledWith(expect.stringContaining(nombre));
      registro.mockRestore();
    },
  );

  it('rechaza otros orígenes y métodos, y contesta la consulta previa', async () => {
    expect((await atender({ origen: 'https://otro.mx' })).status).toBe(403);
    expect((await atender({ metodo: 'GET' })).status).toBe(405);
    expect((await atender({ metodo: 'OPTIONS' })).status).toBe(204);
    expect(pedir).not.toHaveBeenCalled();
  });

  it.each([
    ['muy grande', { cuerpo: { ...datos, mensaje: 'a'.repeat(11000) } }],
    ['que no es JSON', { cuerpo: '{mal' }],
    ['de otro tipo', { encabezados: { 'content-type': 'text/plain' } }],
    ['sin aviso aceptado', { cuerpo: { ...datos, avisoAceptado: false } }],
    ['con datos fuera de las reglas', { cuerpo: { ...datos, whatsapp: '1' } }],
  ])('rechaza un envío %s', async (_, opciones) => {
    expect((await atender(opciones)).status).toBe(400);
    expect(pedir).not.toHaveBeenCalled();
  });

  it('se detiene si la IP pasó el límite', async () => {
    permitido = false;
    expect((await atender()).status).toBe(429);
    expect(llamadas()).toEqual(['permitir_intento']);
  });

  it('no guarda si Turnstile falla o no hay comprobante', async () => {
    expect((await atender({ cuerpo: { ...datos, comprobante: '' } })).status).toBe(403);
    retoBueno = false;
    expect((await atender()).status).toBe(403);
    expect(llamadas()).not.toContain('guardar_solicitud');
  });

  it('solo acepta un reto resuelto en un dominio permitido', async () => {
    for (const otro of ['otro.mx', 'ejemplo.mx.otro.mx', 'sub.ejemplo.mx', undefined]) {
      dominio = otro;
      expect((await atender()).status).toBe(403);
    }
    expect(llamadas()).not.toContain('guardar_solicitud');
    dominio = 'localhost'; // De http://localhost:5173, también permitido.
    expect((await atender()).status).toBe(201);
  });

  it('cuenta igual todas las direcciones de un bloque IPv6 /64', async () => {
    const huella = async (ip) => {
      pedir.mockClear();
      await atender({ encabezados: { 'cf-connecting-ip': ip } });
      return cuerpoDe('permitir_intento').p_huella;
    };
    const base = await huella('2001:db8:1:2::1');
    expect(await huella('2001:0DB8:0001:0002:ffff:eeee:dddd:cccc')).toBe(base);
    expect(await huella('2001:db8:1:3::1')).not.toBe(base);
    expect(await huella('::ffff:203.0.113.7')).toBe(await huella('203.0.113.7'));
    expect(await huella('203.0.113.8')).not.toBe(await huella('203.0.113.7'));
  });

  it('avisa cuando se llenó el tope por hora', async () => {
    guardado = false;
    expect((await atender()).status).toBe(429);
  });

  it('contesta un error genérico si algo de fuera falla, sin registrar datos', async () => {
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {});
    pedir = vi.fn(async () => { throw new TypeError('sin red: Ana 5512345678'); });
    const respuesta = await atender();
    expect(respuesta.status).toBe(500);
    expect(await respuesta.json()).toEqual({ ok: false });
    expect(registro.mock.calls.flat().join(' ')).not.toContain('Ana');
    registro.mockRestore();
  });
});
