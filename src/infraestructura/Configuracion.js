/** Lee las variables de entorno de la página. */
export class Configuracion {
  #variables;

  /** @param {Record<string, string | undefined>} variables */
  constructor(variables) {
    this.#variables = variables;
  }

  /** Enlace para escribir por WhatsApp, o `null` si no hay un número válido. */
  get enlaceWhatsapp() {
    const numero = this.#variables.VITE_WHATSAPP?.trim() ?? '';
    return /^\d{10,15}$/.test(numero) ? `https://wa.me/${numero}` : null;
  }
}
