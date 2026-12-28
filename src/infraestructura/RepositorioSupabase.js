import { RepositorioSolicitudes } from '../nucleo/contratos/RepositorioSolicitudes.js';
import { ErrorDeEnvio } from '../nucleo/errores/ErrorDeEnvio.js';

/** Envía solicitudes a la Edge Function. No toca la tabla directamente. */
export class RepositorioSupabase extends RepositorioSolicitudes {
  static #MOTIVOS = Object.freeze({ 400: ErrorDeEnvio.DATOS, 403: ErrorDeEnvio.VERIFICACION, 429: ErrorDeEnvio.LIMITE });

  #url;
  #clave;
  #pedir;
  #verificador;

  /**
   * @param {object} dependencias
   * @param {string} dependencias.url
   * @param {string} dependencias.clave Clave publishable.
   * @param {typeof fetch} dependencias.pedir
   * @param {{ obtenerComprobante: () => Promise<string | null>, reiniciar: () => void }} dependencias.verificador
   */
  constructor({ url, clave, pedir, verificador }) {
    super();
    this.#url = url.replace(/\/$/, '');
    this.#clave = clave;
    this.#pedir = pedir;
    this.#verificador = verificador;
  }

  async guardar(solicitud) {
    const comprobante = await this.#verificador.obtenerComprobante();
    if (!comprobante) throw new ErrorDeEnvio(ErrorDeEnvio.VERIFICACION);
    let respuesta;
    try {
      respuesta = await this.#pedir(`${this.#url}/functions/v1/enviar-solicitud`, {
        method: 'POST',
        headers: { apikey: this.#clave, 'content-type': 'application/json' },
        body: JSON.stringify({
          nombre: solicitud.nombre,
          whatsapp: solicitud.whatsapp,
          tipoNegocio: solicitud.tipoNegocio,
          mensaje: solicitud.mensaje,
          avisoAceptado: solicitud.avisoAceptado,
          versionAviso: solicitud.versionAviso,
          comprobante,
        }),
        signal: AbortSignal.timeout(20000),
      });
    } catch (error) {
      throw new ErrorDeEnvio(ErrorDeEnvio.SERVIDOR, { cause: error }); // Sin red o sin respuesta.
    } finally {
      this.#verificador.reiniciar(); // Cada comprobante sirve una sola vez.
    }
    if (!respuesta.ok) {
      throw new ErrorDeEnvio(RepositorioSupabase.#MOTIVOS[respuesta.status] ?? ErrorDeEnvio.SERVIDOR);
    }
  }
}
