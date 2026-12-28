/** A una clase hija le falta un método de su contrato. */
export class ErrorNoImplementado extends Error {
  /**
   * @param {string} clase Nombre de la clase incompleta.
   * @param {string} metodo Nombre del método que falta.
   */
  constructor(clase, metodo) {
    super(`A la clase ${clase} le falta implementar ${metodo}().`);
    this.name = 'ErrorNoImplementado';
  }
}
