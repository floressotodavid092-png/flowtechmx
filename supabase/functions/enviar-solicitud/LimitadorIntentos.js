import { ErrorDeEnvio } from '../../../src/nucleo/errores/ErrorDeEnvio.js';
import { bloqueDeIp } from './bloqueDeIp.js';

/** Limita cuántas veces puede intentar una misma IP, sin guardar la IP. */
export class LimitadorIntentos {
  #url;
  #clave;
  #sal;
  #pedir;

  constructor({ url, clave, sal, pedir }) {
    this.#url = url;
    this.#clave = clave;
    this.#sal = sal;
    this.#pedir = pedir;
  }

  /**
   * Registra un intento.
   * @param {string} ip
   * @returns {Promise<boolean>} Falso si ya se pasó del límite.
   */
  async permitir(ip) {
    const respuesta = await this.#pedir(`${this.#url}/rest/v1/rpc/permitir_intento`, {
      method: 'POST',
      headers: { apikey: this.#clave, 'content-type': 'application/json' },
      body: JSON.stringify({ p_huella: await this.#huella(bloqueDeIp(ip)) }),
    });
    if (!respuesta.ok) throw new ErrorDeEnvio(ErrorDeEnvio.SERVIDOR);
    return (await respuesta.json()) === true;
  }

  async #huella(ip) {
    const codificar = (texto) => new TextEncoder().encode(texto);
    const llave = await crypto.subtle.importKey('raw', codificar(this.#sal), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const firma = await crypto.subtle.sign('HMAC', llave, codificar(ip));
    return [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
}
