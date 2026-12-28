/** Carga el script de Cloudflare Turnstile una sola vez, cuando se necesita. */
export class CargadorTurnstile {
  static #DIRECCION = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

  #ventana;
  #promesa = null;

  /** @param {Window} ventana */
  constructor(ventana) {
    this.#ventana = ventana;
  }

  /** @returns {Promise<object>} La API de Turnstile. */
  cargar() {
    this.#promesa ??= new Promise((resolver, rechazar) => {
      const script = this.#ventana.document.createElement('script');
      script.src = CargadorTurnstile.#DIRECCION;
      script.async = true;
      script.onload = () => resolver(this.#ventana.turnstile);
      script.onerror = () => {
        script.remove();
        this.#promesa = null; // Permite reintentar.
        rechazar(new Error('No se pudo cargar Turnstile.'));
      };
      this.#ventana.document.head.append(script);
    });
    return this.#promesa;
  }
}
