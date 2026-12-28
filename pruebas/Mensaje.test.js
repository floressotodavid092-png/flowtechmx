import { expect, it } from 'vitest';
import { Mensaje } from '../src/nucleo/modelos/Mensaje.js';

it('guarda autor y texto sin permitir cambios', () => {
  const mensaje = new Mensaje(Mensaje.CLIENTE, 'Hola');
  expect([mensaje.autor, mensaje.texto]).toEqual(['cliente', 'Hola']);
  expect(() => { mensaje.texto = 'otro'; }).toThrow(TypeError);
});

it('rechaza un autor desconocido', () => {
  expect(() => new Mensaje('robot', 'Hola')).toThrow(TypeError);
});
