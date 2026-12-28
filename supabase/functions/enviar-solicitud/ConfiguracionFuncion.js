import { ErrorDeConfiguracion } from '../../../src/nucleo/errores/ErrorDeConfiguracion.js';

/** Secretos y variables que la función necesita. Falla si falta cualquiera. */
export class ConfiguracionFuncion {
  #valores;
  #telegram;

  /**
   * @param {Record<string, string | undefined>} variables
   * @throws {ErrorDeConfiguracion}
   */
  constructor(variables) {
    const origenes = (variables.ORIGENES_PERMITIDOS ?? '')
      .split(',').map((o) => o.trim().replace(/\/$/, '')).filter((o) => URL.canParse(o));
    const valores = {
      SUPABASE_URL: variables.SUPABASE_URL?.trim(),
      SUPABASE_SECRET_KEYS: ConfiguracionFuncion.#claveSecreta(variables.SUPABASE_SECRET_KEYS),
      TURNSTILE_CLAVE_SECRETA: variables.TURNSTILE_CLAVE_SECRETA?.trim(),
      SAL_HUELLA: variables.SAL_HUELLA?.trim(),
      ORIGENES_PERMITIDOS: origenes.length > 0 ? origenes : null,
    };
    const faltantes = Object.keys(valores).filter((nombre) => !valores[nombre]);
    if (faltantes.length > 0) throw new ErrorDeConfiguracion(faltantes);
    this.#valores = valores;

    // Opcionales: sin ellos se guarda igual, solo que no llega el aviso.
    const token = variables.TELEGRAM_TOKEN?.trim();
    const chatId = variables.TELEGRAM_CHAT_ID?.trim();
    this.#telegram = token && chatId ? Object.freeze({ token, chatId }) : null;
  }

  /** `{ token, chatId }`, o `null` si no están los dos. */
  get telegram() { return this.#telegram; }

  get url() { return this.#valores.SUPABASE_URL; }
  get claveSecreta() { return this.#valores.SUPABASE_SECRET_KEYS; }
  get claveTurnstile() { return this.#valores.TURNSTILE_CLAVE_SECRETA; }
  get sal() { return this.#valores.SAL_HUELLA; }
  get origenes() { return this.#valores.ORIGENES_PERMITIDOS; }
  get dominios() { return this.#valores.ORIGENES_PERMITIDOS.map((o) => new URL(o).hostname); }

  /** Supabase entrega las claves secretas como un diccionario en JSON. */
  static #claveSecreta(texto) {
    try {
      return JSON.parse(texto ?? '').default;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return undefined;
    }
  }
}
