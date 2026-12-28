/** Muestra el widget de Turnstile y entrega su comprobante. */
export class VerificadorTurnstile {
  #claveSitio;
  #cargar;
  #espera;
  #contenedor = null;
  #montaje = null;
  #turnstile = null;
  #widget = null;
  #comprobante = null;
  #pendientes = new Set();

  /**
   * @param {object} dependencias
   * @param {string} dependencias.claveSitio
   * @param {() => Promise<object>} dependencias.cargar Entrega la API de Turnstile.
   * @param {number} [dependencias.espera] Milisegundos máximos para resolver el reto.
   */
  constructor({ claveSitio, cargar, espera = 30000 }) {
    this.#claveSitio = claveSitio;
    this.#cargar = cargar;
    this.#espera = espera;
  }

  /**
   * Pone el widget en la página. Llamarlo de nuevo no duplica nada.
   * @param {Element} contenedor
   */
  montar(contenedor) {
    this.#contenedor = contenedor;
    if (this.#montaje) return this.#montaje;
    const montaje = this.#cargar().then((turnstile) => {
      if (this.#montaje !== montaje) return; // Se destruyó mientras cargaba.
      this.#turnstile = turnstile;
      this.#widget = turnstile.render(contenedor, {
        sitekey: this.#claveSitio,
        language: 'es',
        callback: (comprobante) => this.#entregar(comprobante),
        'expired-callback': () => { this.#comprobante = null; },
        'error-callback': () => {
          this.#entregar(null);
          return true;
        },
      });
    }).catch(() => {
      if (this.#montaje === montaje) this.#montaje = null; // Se reintentará.
      this.#entregar(null);
    });
    this.#montaje = montaje;
    return montaje;
  }

  /** @returns {Promise<string | null>} `null` si no se pudo verificar. */
  obtenerComprobante() {
    if (this.#comprobante) return Promise.resolve(this.#comprobante);
    if (!this.#contenedor) return Promise.resolve(null);
    return new Promise((resolver) => {
      const pendiente = (comprobante) => {
        clearTimeout(temporizador);
        this.#pendientes.delete(pendiente);
        resolver(comprobante);
      };
      const temporizador = setTimeout(() => pendiente(null), this.#espera);
      this.#pendientes.add(pendiente);
      this.montar(this.#contenedor);
    });
  }

  /** Descarta el comprobante usado y pide otro. */
  reiniciar() {
    this.#comprobante = null;
    if (this.#widget !== null) this.#turnstile.reset(this.#widget);
  }

  /** Quita el widget. Se puede volver a montar. */
  destruir() {
    if (this.#widget !== null) this.#turnstile.remove(this.#widget);
    this.#widget = null;
    this.#montaje = null;
    this.#contenedor = null;
    this.#entregar(null);
    this.#comprobante = null;
  }

  #entregar(comprobante) {
    this.#comprobante = comprobante;
    [...this.#pendientes].forEach((pendiente) => pendiente(comprobante));
  }
}
