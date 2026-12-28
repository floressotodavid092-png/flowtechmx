/** No se pudo enviar o guardar una solicitud. */
export class ErrorDeEnvio extends Error {
  static LIMITE = 'limite';
  static VERIFICACION = 'verificacion';
  static DATOS = 'datos';
  static SERVIDOR = 'servidor';

  #motivo;

  /**
   * @param {string} motivo Una de las constantes de la clase.
   * @param {{ cause?: unknown }} [opciones]
   */
  constructor(motivo, opciones) {
    super(`No se pudo enviar la solicitud (${motivo}).`, opciones);
    this.name = 'ErrorDeEnvio';
    this.#motivo = motivo;
  }

  get motivo() {
    return this.#motivo;
  }
}
