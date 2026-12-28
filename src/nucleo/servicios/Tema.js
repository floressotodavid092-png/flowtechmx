import { ErrorNoImplementado } from '../errores/ErrorNoImplementado.js';
import { Publicador } from './Publicador.js';

/** Modo claro u oscuro de la página. */
export class Tema {
  static CLARO = 'claro';
  static OSCURO = 'oscuro';
  static #CLAVE = 'tema';

  #almacen;
  #publicador = new Publicador();
  #modo;
  #elegido;

  /**
   * @param {import('../contratos/Almacen.js').Almacen} almacen
   * @param {boolean} [prefiereOscuro] Preferencia del sistema, si no hay una elección guardada.
   */
  constructor(almacen, prefiereOscuro = false) {
    this.#almacen = almacen;
    const recordado = this.#recordado();
    this.#elegido = recordado !== null;
    this.#modo = recordado ?? Tema.#segun(prefiereOscuro);
  }

  /** Cambia de claro a oscuro y al revés, y recuerda la elección. */
  alternar() {
    this.#modo = this.#modo === Tema.OSCURO ? Tema.CLARO : Tema.OSCURO;
    this.#elegido = true;
    this.#publicador.avisar();
    this.#recordar();
  }

  /**
   * El sistema cambió de preferencia. Solo se sigue si no se ha elegido un modo.
   * @param {boolean} prefiereOscuro
   */
  seguirSistema(prefiereOscuro) {
    const modo = Tema.#segun(prefiereOscuro);
    if (this.#elegido || modo === this.#modo) return;
    this.#modo = modo;
    this.#publicador.avisar();
  }

  /** Suscribe a los cambios. Regresa la función para cancelar. */
  suscribir = (oyente) => this.#publicador.suscribir(oyente);

  /** Modo actual: `Tema.CLARO` o `Tema.OSCURO`. */
  instantanea = () => this.#modo;

  static #segun(prefiereOscuro) {
    return prefiereOscuro ? Tema.OSCURO : Tema.CLARO;
  }

  static #relanzarSiEsDeProgramacion(error) {
    if (error instanceof ErrorNoImplementado) throw error;
  }

  #recordado() {
    try {
      const valor = this.#almacen.leer(Tema.#CLAVE);
      return valor === Tema.CLARO || valor === Tema.OSCURO ? valor : null;
    } catch (error) {
      Tema.#relanzarSiEsDeProgramacion(error);
      return null; // Sin almacenamiento disponible se usa la preferencia del sistema.
    }
  }

  #recordar() {
    try {
      this.#almacen.guardar(Tema.#CLAVE, this.#modo);
    } catch (error) {
      Tema.#relanzarSiEsDeProgramacion(error);
      // El tema cambia aunque no se pueda recordar.
    }
  }
}
