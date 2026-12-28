import { ErrorDeEnvio } from '../../../src/nucleo/errores/ErrorDeEnvio.js';

/** Pregunta a Cloudflare si el comprobante de Turnstile es bueno. */
export class ValidadorTurnstile {
  static #DIRECCION = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
  static #LARGO_MAXIMO = 2048;

  #clave;
  #pedir;
  #dominios;

  /**
   * @param {object} dependencias
   * @param {string} dependencias.clave
   * @param {string[]} dependencias.dominios Dominios donde se permite resolver el reto.
   * @param {typeof fetch} dependencias.pedir
   */
  constructor({ clave, dominios, pedir }) {
    this.#clave = clave;
    this.#dominios = Object.freeze([...dominios]);
    this.#pedir = pedir;
  }

  /**
   * @param {unknown} comprobante
   * @param {string} [ip]
   * @returns {Promise<boolean>}
   */
  async esValido(comprobante, ip) {
    if (typeof comprobante !== 'string' || !comprobante || comprobante.length > ValidadorTurnstile.#LARGO_MAXIMO) {
      return false;
    }
    const respuesta = await this.#pedir(ValidadorTurnstile.#DIRECCION, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: this.#clave, response: comprobante, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    if (!respuesta.ok) throw new ErrorDeEnvio(ErrorDeEnvio.SERVIDOR);
    const { success, hostname } = await respuesta.json();
    return success === true && this.#dominios.includes(hostname);
  }
}
