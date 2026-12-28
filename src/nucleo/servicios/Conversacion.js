import { Mensaje } from '../modelos/Mensaje.js';
import { Publicador } from './Publicador.js';

/** Chat de prueba entre un cliente y el agente de un negocio de ejemplo. */
export class Conversacion {
  static SALUDO = 'Hola, ¿en qué te ayudo?';

  #negocios;
  #espera;
  #temporizador = null;
  #publicador = new Publicador();
  #estado;

  /**
   * @param {readonly import('../modelos/Negocio.js').Negocio[]} negocios El primero queda elegido.
   * @param {number} [espera] Milisegundos que tarda el agente en contestar.
   */
  constructor(negocios, espera = 1200) {
    if (negocios.length === 0) throw new RangeError('Se necesita al menos un negocio.');
    this.#negocios = Object.freeze([...negocios]);
    this.#espera = espera;
    this.#estado = this.#inicio(this.#negocios[0]);
  }

  get negocios() {
    return this.#negocios;
  }

  /**
   * Reinicia el chat con otro negocio y descarta la respuesta pendiente.
   * @param {string} nombre
   * @throws {RangeError} Si no existe.
   */
  elegirNegocio(nombre) {
    const negocio = this.#negocios.find((n) => n.nombre === nombre);
    if (!negocio) throw new RangeError(`No existe el negocio ${nombre}.`);
    this.#cancelarRespuesta();
    this.#cambiar(this.#inicio(negocio));
  }

  /**
   * El cliente hace una pregunta. Mientras el agente escribe se ignoran las demás.
   * @param {number} indice Posición en `negocio.preguntas`.
   */
  preguntar(indice) {
    if (this.#estado.escribiendo) return;
    const { pregunta, respuesta } = this.#buscar(indice);
    this.#agregar(new Mensaje(Mensaje.CLIENTE, pregunta), true);
    this.#temporizador = setTimeout(() => {
      this.#temporizador = null;
      this.#agregar(new Mensaje(Mensaje.AGENTE, respuesta), false);
    }, this.#espera);
  }

  /**
   * Muestra una pregunta ya contestada, sin espera.
   * @param {number} [indice]
   */
  mostrarEjemplo(indice = 0) {
    if (this.#estado.escribiendo) return;
    const { pregunta, respuesta } = this.#buscar(indice);
    this.#agregar(new Mensaje(Mensaje.CLIENTE, pregunta), false);
    this.#agregar(new Mensaje(Mensaje.AGENTE, respuesta), false);
  }

  /**
   * Cancela la respuesta pendiente. Se puede llamar varias veces y la
   * conversación se puede seguir usando después.
   */
  destruir() {
    if (this.#temporizador === null) return;
    this.#cancelarRespuesta();
    const { negocio, mensajes } = this.#estado;
    this.#cambiar(this.#crearEstado(negocio, [...mensajes], false));
  }

  /** Suscribe a los cambios. Regresa la función para cancelar. */
  suscribir = (oyente) => this.#publicador.suscribir(oyente);

  /** `{ negocio, mensajes, escribiendo }` */
  instantanea = () => this.#estado;

  #cancelarRespuesta() {
    clearTimeout(this.#temporizador);
    this.#temporizador = null;
  }

  #buscar(indice) {
    const encontrada = this.#estado.negocio.preguntas[indice];
    if (!encontrada) throw new RangeError(`No existe la pregunta ${indice}.`);
    return encontrada;
  }

  #inicio(negocio) {
    return this.#crearEstado(negocio, [new Mensaje(Mensaje.AGENTE, Conversacion.SALUDO)], false);
  }

  #agregar(mensaje, escribiendo) {
    const { negocio, mensajes } = this.#estado;
    this.#cambiar(this.#crearEstado(negocio, [...mensajes, mensaje], escribiendo));
  }

  #crearEstado(negocio, mensajes, escribiendo) {
    return Object.freeze({ negocio, mensajes: Object.freeze(mensajes), escribiendo });
  }

  #cambiar(estado) {
    this.#estado = estado;
    this.#publicador.avisar();
  }
}
