/**
 * Contrato para recordar valores simples. Cada plataforma lo implementa a su manera.
 * @abstract
 */
export class Almacen {
  constructor() {
    if (new.target === Almacen) throw new TypeError('Almacen es un contrato: crea una clase hija.');
  }

  /**
   * @param {string} clave
   * @returns {string | null}
   */
  leer(clave) {
    throw new Error('Falta implementar leer().');
  }

  /**
   * @param {string} clave
   * @param {string} valor
   */
  guardar(clave, valor) {
    throw new Error('Falta implementar guardar().');
  }
}
