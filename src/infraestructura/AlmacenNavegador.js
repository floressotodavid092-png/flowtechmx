import { Almacen } from '../nucleo/contratos/Almacen.js';

/** Recuerda valores en el almacenamiento del navegador. */
export class AlmacenNavegador extends Almacen {
  #obtenerAlmacenamiento;

  /**
   * @param {() => Storage} obtenerAlmacenamiento Como función, porque el navegador puede bloquear el acceso.
   */
  constructor(obtenerAlmacenamiento) {
    super();
    this.#obtenerAlmacenamiento = obtenerAlmacenamiento;
  }

  leer(clave) {
    return this.#obtenerAlmacenamiento().getItem(clave);
  }

  guardar(clave, valor) {
    this.#obtenerAlmacenamiento().setItem(clave, valor);
  }
}
