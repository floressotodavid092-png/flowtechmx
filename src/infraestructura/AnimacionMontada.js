/** Una animación ya puesta en la página: decide cuándo se mueve. */
export class AnimacionMontada {
  #animacion;
  #calma;
  #observador;
  #alDestruir;
  #cuadroEnCalma;
  #visible = false;
  #activa;
  #destruida = false;

  /**
   * @param {object} dependencias
   * @param {object} dependencias.animacion Animación creada por lottie.
   * @param {Element} dependencias.contenedor
   * @param {MediaQueryList} dependencias.calma Preferencia de movimiento reducido.
   * @param {(alCambiar: IntersectionObserverCallback) => IntersectionObserver} dependencias.crearObservador
   * @param {() => void} dependencias.alDestruir
   * @param {object} [opciones]
   * @param {boolean} [opciones.activa] Si es falso, se queda en el primer cuadro.
   * @param {number} [opciones.cuadroEnCalma] Cuadro fijo sin movimiento, de 0 a 1.
   */
  constructor(
    { animacion, contenedor, calma, crearObservador, alDestruir },
    { activa = true, cuadroEnCalma = 0.85 } = {},
  ) {
    this.#animacion = animacion;
    this.#calma = calma;
    this.#alDestruir = alDestruir;
    this.#activa = activa;
    this.#cuadroEnCalma = cuadroEnCalma;
    this.#observador = crearObservador((entradas) => this.#verse(entradas.at(-1).isIntersecting));
    this.#observador.observe(contenedor);
    calma.addEventListener('change', this.#aplicar);
    animacion.addEventListener('DOMLoaded', this.#aplicar);
    this.#aplicar();
  }

  /**
   * Enciende o apaga el movimiento.
   * @param {boolean} activa
   */
  activar(activa) {
    if (this.#destruida || activa === this.#activa) return;
    this.#activa = activa;
    this.#aplicar();
  }

  /** Libera la animación y deja de observar. */
  destruir() {
    if (this.#destruida) return;
    this.#destruida = true;
    this.#observador.disconnect();
    this.#calma.removeEventListener('change', this.#aplicar);
    this.#animacion.destroy();
    this.#alDestruir();
  }

  #verse(visible) {
    if (visible && !this.#visible && !this.#calma.matches) this.#animacion.goToAndStop(0, true);
    this.#visible = visible;
    this.#aplicar();
  }

  #aplicar = () => {
    if (this.#destruida) return;
    if (!this.#activa) {
      this.#animacion.goToAndStop(0, true);
    } else if (this.#calma.matches) {
      const cuadro = Math.floor(this.#animacion.totalFrames * this.#cuadroEnCalma);
      this.#animacion.goToAndStop(cuadro, true);
    } else if (this.#visible) {
      this.#animacion.play();
    } else {
      this.#animacion.pause();
    }
  };
}
