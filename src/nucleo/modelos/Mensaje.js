/** Un mensaje del chat de prueba. */
export class Mensaje {
  static CLIENTE = 'cliente';
  static AGENTE = 'agente';

  #autor;
  #texto;

  /**
   * @param {string} autor `Mensaje.CLIENTE` o `Mensaje.AGENTE`.
   * @param {string} texto
   */
  constructor(autor, texto) {
    if (autor !== Mensaje.CLIENTE && autor !== Mensaje.AGENTE) {
      throw new TypeError(`Autor desconocido: ${autor}`);
    }
    this.#autor = autor;
    this.#texto = texto;
  }

  get autor() {
    return this.#autor;
  }

  get texto() {
    return this.#texto;
  }
}
