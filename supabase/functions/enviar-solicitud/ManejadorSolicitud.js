import { ErrorDeNotificacion } from '../../../src/nucleo/errores/ErrorDeNotificacion.js';
import { ErrorDeEnvio } from '../../../src/nucleo/errores/ErrorDeEnvio.js';
import { Solicitud } from '../../../src/nucleo/modelos/Solicitud.js';

/** Atiende cada petición: revisa en orden y se detiene en el primer fallo. */
export class ManejadorSolicitud {
  static #TAMANO_MAXIMO = 10 * 1024;
  static #ESTADOS = Object.freeze({
    [ErrorDeEnvio.DATOS]: 400,
    [ErrorDeEnvio.VERIFICACION]: 403,
    [ErrorDeEnvio.LIMITE]: 429,
    [ErrorDeEnvio.SERVIDOR]: 500,
  });

  #origenes;
  #limitador;
  #validador;
  #repositorio;
  #notificador;

  /**
   * @param {object} dependencias
   * @param {import('../../../src/nucleo/contratos/Notificador.js').Notificador | null} [dependencias.notificador]
   *   `null` si no hay a quién avisar.
   */
  constructor({ origenes, limitador, validador, repositorio, notificador = null }) {
    this.#origenes = origenes;
    this.#limitador = limitador;
    this.#validador = validador;
    this.#repositorio = repositorio;
    this.#notificador = notificador;
  }

  /**
   * @param {Request} peticion
   * @returns {Promise<Response>}
   */
  async atender(peticion) {
    const origen = peticion.headers.get('origin');
    if (!this.#origenes.includes(origen)) return Response.json({ ok: false }, { status: 403 });

    const cors = { 'access-control-allow-origin': origen, vary: 'Origin' };
    if (peticion.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type, apikey' },
      });
    }
    const responder = (status) => Response.json({ ok: status < 300 }, { status, headers: cors });
    if (peticion.method !== 'POST') return responder(405);

    try {
      await this.#procesar(peticion);
      return responder(201);
    } catch (error) {
      // Nunca se registran los datos de la persona, solo qué falló.
      if (error instanceof ErrorDeEnvio) return responder(ManejadorSolicitud.#ESTADOS[error.motivo]);
      console.error('Fallo al atender:', error?.name);
      return responder(500);
    }
  }

  async #procesar(peticion) {
    const datos = await ManejadorSolicitud.#leer(peticion);
    const solicitud = new Solicitud(datos);
    if (!solicitud.esValida()) throw new ErrorDeEnvio(ErrorDeEnvio.DATOS);

    // Cloudflare escribe este encabezado. x-forwarded-for no se usa: el visitante puede inventarlo.
    const ip = peticion.headers.get('cf-connecting-ip') ?? undefined;
    if (!(await this.#limitador.permitir(ip ?? 'desconocida'))) throw new ErrorDeEnvio(ErrorDeEnvio.LIMITE);
    if (!(await this.#validador.esValido(datos.comprobante, ip))) throw new ErrorDeEnvio(ErrorDeEnvio.VERIFICACION);

    await this.#repositorio.guardar(solicitud);
    await this.#avisar(solicitud);
  }

  /** La solicitud ya está guardada: un fallo aquí se registra, pero no la echa abajo. */
  async #avisar(solicitud) {
    try {
      await this.#notificador?.avisar(solicitud);
    } catch (error) {
      // De un error desconocido solo se registra el tipo: su texto podría traer datos.
      console.error(error instanceof ErrorDeNotificacion ? error.message : `No se pudo avisar: ${error?.name}.`);
    }
  }

  /** Lee el cuerpo sin aceptar más del tamaño máximo. */
  static async #leer(peticion) {
    const invalido = () => new ErrorDeEnvio(ErrorDeEnvio.DATOS);
    if (!peticion.headers.get('content-type')?.startsWith('application/json') || !peticion.body) throw invalido();
    const partes = [];
    let total = 0;
    for await (const parte of peticion.body) {
      total += parte.byteLength;
      if (total > ManejadorSolicitud.#TAMANO_MAXIMO) throw invalido();
      partes.push(parte);
    }
    try {
      const datos = JSON.parse(await new Blob(partes).text());
      if (datos && typeof datos === 'object') return datos;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw invalido();
  }
}
