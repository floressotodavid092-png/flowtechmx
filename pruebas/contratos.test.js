import { describe, expect, it } from 'vitest';
import { Almacen } from '../src/nucleo/contratos/Almacen.js';
import { RepositorioSolicitudes } from '../src/nucleo/contratos/RepositorioSolicitudes.js';
import { ErrorNoImplementado } from '../src/nucleo/errores/ErrorNoImplementado.js';

describe('Almacen', () => {
  it('no se puede crear directamente', () => {
    expect(() => new Almacen()).toThrow(TypeError);
  });

  it('exige que la clase hija implemente sus métodos', () => {
    class Incompleto extends Almacen {}
    expect(() => new Incompleto().leer('a')).toThrow(ErrorNoImplementado);
    expect(() => new Incompleto().leer('a')).toThrow('A la clase Incompleto le falta implementar leer().');
    expect(() => new Incompleto().guardar('a', 'b')).toThrow('A la clase Incompleto le falta implementar guardar().');
  });
});

describe('RepositorioSolicitudes', () => {
  it('no se puede crear directamente', () => {
    expect(() => new RepositorioSolicitudes()).toThrow(TypeError);
  });

  it('exige que la clase hija implemente guardar()', async () => {
    class Incompleto extends RepositorioSolicitudes {}
    await expect(new Incompleto().guardar({})).rejects.toThrow(ErrorNoImplementado);
    await expect(new Incompleto().guardar({})).rejects.toThrow('A la clase Incompleto le falta implementar guardar().');
  });
});
