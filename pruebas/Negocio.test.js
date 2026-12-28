import { expect, it } from 'vitest';
import { Negocio } from '../src/nucleo/modelos/Negocio.js';
import { negociosDeEjemplo } from '../src/nucleo/modelos/negociosDeEjemplo.js';

it('protege sus preguntas de cambios externos', () => {
  const preguntas = [{ etiqueta: 'a', pregunta: 'b', respuesta: 'c' }];
  const negocio = new Negocio({ nombre: 'N', cuenta: 'C', preguntas });
  preguntas[0].respuesta = 'otra';
  expect(negocio.preguntas[0].respuesta).toBe('c');
  expect(() => negocio.preguntas.push({})).toThrow(TypeError);
});

it('trae dentista, veterinaria y gimnasio con tres preguntas cada uno', () => {
  expect(negociosDeEjemplo.map((n) => n.nombre)).toEqual(['Dentista', 'Veterinaria', 'Gimnasio']);
  for (const negocio of negociosDeEjemplo) expect(negocio.preguntas).toHaveLength(3);
});
