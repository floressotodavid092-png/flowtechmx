import { AvisoPrivacidad } from './AvisoPrivacidad.js';

/** Solicitud de contacto. Limpia sus datos al crearse y sabe validarse. */
export class Solicitud {
  static LIMITES = Object.freeze({
    nombre: Object.freeze({ minimo: 2, maximo: 80 }),
    tipoNegocio: Object.freeze({ minimo: 2, maximo: 60 }),
    mensaje: Object.freeze({ minimo: 5, maximo: 1000 }),
  });

  #nombre;
  #whatsapp;
  #tipoNegocio;
  #mensaje;
  #avisoAceptado;
  #versionAviso;

  /**
   * @param {object} [datos]
   * @param {string} [datos.nombre]
   * @param {string} [datos.whatsapp] 10 dígitos, con o sin +52 o +521.
   * @param {string} [datos.tipoNegocio]
   * @param {string} [datos.mensaje]
   * @param {boolean} [datos.avisoAceptado] Aviso de privacidad.
   * @param {string} [datos.versionAviso] Versión del aviso que se mostró.
   */
  constructor({ nombre, whatsapp, tipoNegocio, mensaje, avisoAceptado, versionAviso } = {}) {
    this.#nombre = Solicitud.#limpiar(nombre);
    this.#whatsapp = Solicitud.#normalizarNumero(whatsapp);
    this.#tipoNegocio = Solicitud.#limpiar(tipoNegocio);
    this.#mensaje = Solicitud.#limpiar(mensaje);
    this.#avisoAceptado = avisoAceptado === true;
    this.#versionAviso = Solicitud.#limpiar(versionAviso);
  }

  get nombre() {
    return this.#nombre;
  }

  get whatsapp() {
    return this.#whatsapp;
  }

  get tipoNegocio() {
    return this.#tipoNegocio;
  }

  get mensaje() {
    return this.#mensaje;
  }

  get avisoAceptado() {
    return this.#avisoAceptado;
  }

  get versionAviso() {
    return this.#versionAviso;
  }

  /**
   * @returns {Record<string, string>} Un texto por cada campo que falló. Vacío si todo está bien.
   */
  errores() {
    const errores = {};
    this.#revisarLargo(errores, 'nombre', 'Escribe tu nombre');
    if (!/^\d{10}$/.test(this.#whatsapp)) {
      errores.whatsapp = 'Escribe tu WhatsApp a 10 dígitos.';
    }
    this.#revisarLargo(errores, 'tipoNegocio', 'Escribe tu tipo de negocio');
    this.#revisarLargo(errores, 'mensaje', 'Cuéntanos qué necesitas');
    if (!this.#avisoAceptado) {
      errores.avisoAceptado = 'Acepta el aviso de privacidad.';
    } else if (this.#versionAviso !== AvisoPrivacidad.VERSION) {
      errores.avisoAceptado = 'El aviso de privacidad cambió. Recarga la página y acéptalo de nuevo.';
    }
    return errores;
  }

  /** @returns {boolean} */
  esValida() {
    return Object.keys(this.errores()).length === 0;
  }

  #revisarLargo(errores, campo, peticion) {
    const { minimo, maximo } = Solicitud.LIMITES[campo];
    const largo = [...this[campo]].length; // Cuenta como la base de datos.
    if (largo < minimo || largo > maximo) {
      errores[campo] = `${peticion} (de ${minimo} a ${maximo} caracteres).`;
    }
  }

  static #limpiar(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
  }

  static #normalizarNumero(valor) {
    const numero = Solicitud.#limpiar(valor).replace(/[\s().-]/g, '');
    return numero.replace(/^\+?521?(?=\d{10}$)/, '');
  }
}
