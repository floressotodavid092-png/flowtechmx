import { ErrorDeEnvio } from '../errores/ErrorDeEnvio.js';
import { AvisoPrivacidad } from '../modelos/AvisoPrivacidad.js';
import { Solicitud } from '../modelos/Solicitud.js';
import { Publicador } from './Publicador.js';

/** Estado del envío del formulario de contacto. */
export class EnvioSolicitud {
  static LISTO = 'listo';
  static ENVIANDO = 'enviando';
  static ENVIADO = 'enviado';
  static ERROR = 'error';

  #repositorio;
  #publicador = new Publicador();
  #estado = EnvioSolicitud.#crear(EnvioSolicitud.LISTO);

  /** @param {import('../contratos/RepositorioSolicitudes.js').RepositorioSolicitudes} repositorio */
  constructor(repositorio) {
    this.#repositorio = repositorio;
  }

  /**
   * Valida y envía. Mientras envía o después de enviar, no hace nada.
   * @param {object} datos Los campos del formulario.
   */
  async enviar(datos) {
    if (this.#estado.estado === EnvioSolicitud.ENVIANDO || this.#estado.estado === EnvioSolicitud.ENVIADO) return;
    const solicitud = new Solicitud({ ...datos, versionAviso: AvisoPrivacidad.VERSION });
    if (!solicitud.esValida()) {
      this.#cambiar(EnvioSolicitud.LISTO, { errores: solicitud.errores() });
      return;
    }
    this.#cambiar(EnvioSolicitud.ENVIANDO);
    try {
      await this.#repositorio.guardar(solicitud);
      this.#cambiar(EnvioSolicitud.ENVIADO);
    } catch (error) {
      const esDeEnvio = error instanceof ErrorDeEnvio;
      this.#cambiar(EnvioSolicitud.ERROR, { motivo: esDeEnvio ? error.motivo : ErrorDeEnvio.SERVIDOR });
      if (!esDeEnvio) throw error; // Es un error de programación: no se esconde.
    }
  }

  /** Suscribe a los cambios. Regresa la función para cancelar. */
  suscribir = (oyente) => this.#publicador.suscribir(oyente);

  /** `{ estado, errores, motivo }` */
  instantanea = () => this.#estado;

  #cambiar(estado, extra) {
    this.#estado = EnvioSolicitud.#crear(estado, extra);
    this.#publicador.avisar();
  }

  static #crear(estado, { errores = {}, motivo = null } = {}) {
    return Object.freeze({ estado, errores: Object.freeze(errores), motivo });
  }
}
