import { ErrorDeConfiguracion } from '../nucleo/errores/ErrorDeConfiguracion.js';

/** Lee las variables de entorno de la página. */
export class Configuracion {
  #variables;

  /** @param {Record<string, string | undefined>} variables */
  constructor(variables) {
    this.#variables = variables;
  }

  /**
   * Lo necesario para el formulario.
   * @returns {{ url: string, clave: string, claveSitio: string }}
   * @throws {ErrorDeConfiguracion} Dice qué variables faltan.
   */
  get formulario() {
    const nombres = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_CLAVE_PUBLICA', 'VITE_TURNSTILE_CLAVE_SITIO'];
    const [url, clave, claveSitio] = nombres.map((nombre) => this.#variables[nombre]?.trim());
    const faltantes = nombres.filter((nombre) => !this.#variables[nombre]?.trim());
    if (faltantes.length > 0) throw new ErrorDeConfiguracion(faltantes);
    return { url, clave, claveSitio };
  }

  /** Enlace para escribir por WhatsApp, o `null` si no hay un número válido. */
  get enlaceWhatsapp() {
    const numero = this.#variables.VITE_WHATSAPP?.trim() ?? '';
    return /^\d{10,15}$/.test(numero) ? `https://wa.me/${numero}` : null;
  }
}
