import { describe, expect, it, vi } from 'vitest';
import { Almacen } from '../src/nucleo/contratos/Almacen.js';
import { Tema } from '../src/nucleo/servicios/Tema.js';

class AlmacenFalso extends Almacen {
  #datos = new Map();
  leer(clave) { return this.#datos.get(clave) ?? null; }
  guardar(clave, valor) { this.#datos.set(clave, valor); }
}

class AlmacenRoto extends Almacen {
  leer() { throw new Error('bloqueado'); }
  guardar() { throw new Error('bloqueado'); }
}

describe('Tema', () => {
  it('sigue la preferencia del sistema si no hay elección', () => {
    expect(new Tema(new AlmacenFalso()).instantanea()).toBe(Tema.CLARO);
    expect(new Tema(new AlmacenFalso(), true).instantanea()).toBe(Tema.OSCURO);
  });

  it('alterna, avisa y recuerda la elección', () => {
    const almacen = new AlmacenFalso();
    const tema = new Tema(almacen);
    const oyente = vi.fn();
    tema.suscribir(oyente);
    tema.alternar();
    expect(tema.instantanea()).toBe(Tema.OSCURO);
    expect(oyente).toHaveBeenCalledOnce();
    expect(new Tema(almacen, false).instantanea()).toBe(Tema.OSCURO);
    tema.alternar();
    expect(new Tema(almacen, true).instantanea()).toBe(Tema.CLARO);
  });

  it('ignora un valor guardado que no conoce', () => {
    const almacen = new AlmacenFalso();
    almacen.guardar('tema', 'morado');
    expect(new Tema(almacen).instantanea()).toBe(Tema.CLARO);
  });

  it('sigue al sistema solo mientras no haya elección', () => {
    const tema = new Tema(new AlmacenFalso());
    tema.seguirSistema(true);
    expect(tema.instantanea()).toBe(Tema.OSCURO);
    tema.alternar();
    tema.seguirSistema(true);
    expect(tema.instantanea()).toBe(Tema.CLARO);
  });

  it('funciona aunque el almacén falle', () => {
    const tema = new Tema(new AlmacenRoto());
    tema.alternar();
    expect(tema.instantanea()).toBe(Tema.OSCURO);
  });
});
