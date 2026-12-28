import { AnimacionMontada } from './AnimacionMontada.js';

/** Crea animaciones Lottie y lleva la cuenta de las que siguen vivas. */
export class ReproductorLottie {
  #lottie;
  #calma;
  #crearObservador;
  #crearObservadorDeCercania;
  #vivas = new Set();

  /**
   * @param {object} dependencias
   * @param {{ loadAnimation: Function }} dependencias.lottie
   * @param {MediaQueryList} dependencias.calma Preferencia de movimiento reducido.
   * @param {(alCambiar: IntersectionObserverCallback) => IntersectionObserver} dependencias.crearObservador
   * @param {(alCambiar: IntersectionObserverCallback) => IntersectionObserver} [dependencias.crearObservadorDeCercania]
   *   Observador con margen, para saber que algo está por verse.
   */
  constructor({ lottie, calma, crearObservador, crearObservadorDeCercania }) {
    this.#lottie = lottie;
    this.#calma = calma;
    this.#crearObservador = crearObservador;
    this.#crearObservadorDeCercania = crearObservadorDeCercania;
  }

  /** Cuántas animaciones siguen en memoria. */
  get vivas() {
    return this.#vivas.size;
  }

  /**
   * Llama una sola vez a `alCercano` cuando el elemento está por verse.
   * @param {Element} elemento
   * @param {() => void} alCercano
   * @returns {() => void} Función que deja de observar.
   */
  alAcercarse(elemento, alCercano) {
    let listo = false;
    const observador = this.#crearObservadorDeCercania((entradas) => {
      if (listo || !entradas.some((entrada) => entrada.isIntersecting)) return;
      listo = true;
      observador.disconnect();
      alCercano();
    });
    observador.observe(elemento);
    return () => observador.disconnect();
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
