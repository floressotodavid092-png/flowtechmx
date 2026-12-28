/** Un servicio que ofrece Flowtech. */
export class Servicio {
  #nombre;
  #descripcion;
  #beneficios;

  /**
   * @param {object} datos
   * @param {string} datos.nombre
   * @param {string} datos.descripcion
   * @param {string[]} [datos.beneficios]
   */
  constructor({ nombre, descripcion, beneficios = [] }) {
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#beneficios = Object.freeze([...beneficios]);
  }

  get nombre() {
    return this.#nombre;
  }

  get descripcion() {
    return this.#descripcion;
  }

  get beneficios() {
    return this.#beneficios;
  }
}
