import { ErrorNoImplementado } from '../errores/ErrorNoImplementado.js';

/**
 * Contrato para guardar solicitudes de contacto.
 * @abstract
 */
export class RepositorioSolicitudes {
  constructor() {
    if (new.target === RepositorioSolicitudes) {
      throw new TypeError('RepositorioSolicitudes es un contrato: crea una clase hija.');
    }
  }

  /**
   * @param {import('../modelos/Solicitud.js').Solicitud} solicitud
   * @returns {Promise<void>}
   */
  async guardar(solicitud) {
    throw new ErrorNoImplementado(this.constructor.name, 'guardar');
  }
}
