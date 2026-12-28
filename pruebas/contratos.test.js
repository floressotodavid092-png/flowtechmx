import { describe, expect, it } from 'vitest';
import { Almacen } from '../src/nucleo/contratos/Almacen.js';
import { RepositorioSolicitudes } from '../src/nucleo/contratos/RepositorioSolicitudes.js';

describe('Almacen', () => {
  it('no se puede crear directamente', () => {
    expect(() => new Almacen()).toThrow(TypeError);
  });

  it('exige que la clase hija implemente sus métodos', () => {
    class Incompleto extends Almacen {}
    expect(() => new Incompleto().leer('a')).toThrow();
    expect(() => new Incompleto().guardar('a', 'b')).toThrow();
  });
});

describe('RepositorioSolicitudes', () => {
  it('no se puede crear directamente', () => {
    expect(() => new RepositorioSolicitudes()).toThrow(TypeError);
  });

  it('exige que la clase hija implemente guardar()', async () => {
    class Incompleto extends RepositorioSolicitudes {}
    await expect(new Incompleto().guardar({})).rejects.toThrow();
  });
});
