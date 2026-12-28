/** Lleva la lista de quienes quieren enterarse de un cambio. */
export class Publicador {
  #oyentes = new Set();

  /**
   * @param {() => void} oyente
   * @returns {() => void} Función que cancela la suscripción.
   */
  suscribir(oyente) {
    this.#oyentes.add(oyente);
    return () => {
      this.#oyentes.delete(oyente);
    };
  }

  /** Avisa a todos los suscritos. */
  avisar() {
    this.#oyentes.forEach((oyente) => oyente());
  }
}
