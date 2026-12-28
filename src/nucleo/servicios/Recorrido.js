import { Publicador } from './Publicador.js';

/** Avance por las pantallas del recorrido. Los pasos empiezan en 0. */
export class Recorrido {
  static TOTAL = 3;

  #publicador = new Publicador();
  #estado = Object.freeze({ paso: 0, esUltimo: false });

  /** Avanza un paso. En el último no hace nada. */
  siguiente() {
    if (!this.esUltimo()) this.irA(this.#estado.paso + 1);
  }

  /**
   * @param {number} paso De 0 a `Recorrido.TOTAL - 1`.
   * @throws {RangeError} Si el paso no existe.
   */
  irA(paso) {
    if (!Number.isInteger(paso) || paso < 0 || paso >= Recorrido.TOTAL) {
      throw new RangeError(`No existe el paso ${paso}.`);
    }
    if (paso === this.#estado.paso) return;
    this.#estado = Object.freeze({ paso, esUltimo: paso === Recorrido.TOTAL - 1 });
    this.#publicador.avisar();
  }

  /** Va directo al último paso. */
  saltar() {
    this.irA(Recorrido.TOTAL - 1);
  }

  /** @returns {boolean} */
  esUltimo() {
    return this.#estado.esUltimo;
  }

  /** Suscribe a los cambios. Regresa la función para cancelar. */
  suscribir = (oyente) => this.#publicador.suscribir(oyente);

  /** `{ paso, esUltimo }` */
  instantanea = () => this.#estado;
}
