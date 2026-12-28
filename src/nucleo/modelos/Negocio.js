/** Negocio de ejemplo con las preguntas que se le pueden hacer a su agente. */
export class Negocio {
  #nombre;
  #cuenta;
  #preguntas;

  /**
   * @param {object} datos
   * @param {string} datos.nombre Texto del botón para elegirlo.
   * @param {string} datos.cuenta Nombre que aparece en el chat.
   * @param {{ etiqueta: string, pregunta: string, respuesta: string }[]} datos.preguntas
   */
  constructor({ nombre, cuenta, preguntas }) {
    this.#nombre = nombre;
    this.#cuenta = cuenta;
    this.#preguntas = Object.freeze(preguntas.map((p) => Object.freeze({ ...p })));
  }

  get nombre() {
    return this.#nombre;
  }

  get cuenta() {
    return this.#cuenta;
  }

  get preguntas() {
    return this.#preguntas;
  }
}
