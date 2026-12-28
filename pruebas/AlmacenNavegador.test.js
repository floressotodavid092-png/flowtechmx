import { expect, it } from 'vitest';
import { AlmacenNavegador } from '../src/infraestructura/AlmacenNavegador.js';
import { Almacen } from '../src/nucleo/contratos/Almacen.js';

it('cumple el contrato usando el almacenamiento que recibe', () => {
  const datos = new Map();
  const almacen = new AlmacenNavegador(() => ({
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => datos.set(clave, valor),
  }));
  expect(almacen).toBeInstanceOf(Almacen);
  expect(almacen.leer('tema')).toBeNull();
  almacen.guardar('tema', 'oscuro');
  expect(almacen.leer('tema')).toBe('oscuro');
});
