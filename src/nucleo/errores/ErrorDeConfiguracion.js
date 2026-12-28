/** Faltan variables de entorno o secretos. */
export class ErrorDeConfiguracion extends Error {
  /** @param {string[]} faltantes Nombres, nunca valores. */
  constructor(faltantes) {
    super(`Falta configurar: ${faltantes.join(', ')}.`);
    this.name = 'ErrorDeConfiguracion';
  }
}
