import { AnimacionMontada } from './AnimacionMontada.js';

/** Crea animaciones Lottie y lleva la cuenta de las que siguen vivas. */
export class ReproductorLottie {
  #lottie;
  #calma;
  #crearObservador;
  #vivas = new Set();

  /**
   * @param {object} dependencias
   * @param {{ loadAnimation: Function }} dependencias.lottie
   * @param {MediaQueryList} dependencias.calma Preferencia de movimiento reducido.
   * @param {(alCambiar: IntersectionObserverCallback) => IntersectionObserver} dependencias.crearObservador
   */
  constructor({ lottie, calma, crearObservador }) {
    this.#lottie = lottie;
    this.#calma = calma;
    this.#crearObservador = crearObservador;
  }

  /** Cuántas animaciones siguen en memoria. */
  get vivas() {
    return this.#vivas.size;
  }

  /**
   * @param {Element} contenedor
   * @param {object} datos Lottie los modifica: hay que pasar una copia.
   * @param {{ activa?: boolean, cuadroEnCalma?: number }} [opciones]
   * @returns {AnimacionMontada}
   */
  montar(contenedor, datos, opciones) {
    const animacion = this.#lottie.loadAnimation({
      container: contenedor,
      renderer: 'svg',
      loop: true,
      autoplay: false,
      animationData: datos,
    });
    const montada = new AnimacionMontada({
      animacion,
      contenedor,
      calma: this.#calma,
      crearObservador: this.#crearObservador,
      alDestruir: () => this.#vivas.delete(montada),
    }, opciones);
    this.#vivas.add(montada);
    return montada;
  }
}
