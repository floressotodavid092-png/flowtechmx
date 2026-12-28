import { ErrorNoImplementado } from '../errores/ErrorNoImplementado.js';

/**
 * Contrato para avisar que llegó una solicitud.
 * @abstract
 */
export class Notificador {
  constructor() {
    if (new.target === Notificador) throw new TypeError('Notificador es un contrato: crea una clase hija.');
  }

  /**
   * @param {import('../modelos/Solicitud.js').Solicitud} solicitud
   * @returns {Promise<void>}
   */
  async avisar(solicitud) {
    throw new ErrorNoImplementado(this.constructor.name, 'avisar');
  }
}
