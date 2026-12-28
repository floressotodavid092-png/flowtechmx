/**
 * No se pudo mandar un aviso. El mensaje se puede registrar:
 * nunca lleva datos personales, direcciones ni claves.
 */
export class ErrorDeNotificacion extends Error {
  /** @param {string} razon Texto fijo o código de respuesta. */
  constructor(razon) {
    super(`No se pudo avisar: ${razon}.`);
    this.name = 'ErrorDeNotificacion';
  }
}
