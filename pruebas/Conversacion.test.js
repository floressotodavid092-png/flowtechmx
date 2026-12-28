import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Mensaje } from '../src/nucleo/modelos/Mensaje.js';
import { negociosDeEjemplo } from '../src/nucleo/modelos/negociosDeEjemplo.js';
import { Conversacion } from '../src/nucleo/servicios/Conversacion.js';

const textos = (conversacion) => conversacion.instantanea().mensajes.map((m) => m.texto);

describe('Conversacion', () => {
  let conversacion;
  beforeEach(() => {
    vi.useFakeTimers();
    conversacion = new Conversacion(negociosDeEjemplo, 500);
  });
  afterEach(() => vi.useRealTimers());

  it('empieza con el primer negocio y su saludo', () => {
    expect(conversacion.instantanea().negocio.nombre).toBe('Dentista');
    expect(textos(conversacion)).toEqual([Conversacion.SALUDO]);
    expect(conversacion.instantanea().escribiendo).toBe(false);
  });

  it('escribe durante la espera y luego contesta', () => {
    conversacion.preguntar(0);
    expect(conversacion.instantanea().escribiendo).toBe(true);
    vi.advanceTimersByTime(499);
    expect(textos(conversacion)).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(conversacion.instantanea().escribiendo).toBe(false);
    expect(conversacion.instantanea().mensajes.at(-1).autor).toBe(Mensaje.AGENTE);
    expect(textos(conversacion)).toHaveLength(3);
  });

  it('ignora preguntas mientras escribe', () => {
    conversacion.preguntar(0);
    conversacion.preguntar(1);
    vi.runAllTimers();
    expect(textos(conversacion)).toHaveLength(3);
  });

  it('al cambiar de negocio descarta la respuesta pendiente', () => {
    conversacion.preguntar(0);
    conversacion.elegirNegocio('Gimnasio');
    vi.runAllTimers();
    expect(conversacion.instantanea().negocio.cuenta).toBe('Gimnasio');
    expect(textos(conversacion)).toEqual([Conversacion.SALUDO]);
  });

  it('muestra un ejemplo sin esperar', () => {
    conversacion.mostrarEjemplo();
    expect(textos(conversacion)).toHaveLength(3);
    expect(conversacion.instantanea().escribiendo).toBe(false);
  });

  it('avisa y conserva la instantánea mientras no haya cambios', () => {
    const oyente = vi.fn();
    conversacion.suscribir(oyente);
    const antes = conversacion.instantanea();
    expect(conversacion.instantanea()).toBe(antes);
    conversacion.preguntar(0);
    vi.runAllTimers();
    expect(oyente).toHaveBeenCalledTimes(2);
    expect(conversacion.instantanea()).not.toBe(antes);
  });

  it('destruir() cancela la respuesta pendiente y deja de escribir', () => {
    const oyente = vi.fn();
    conversacion.preguntar(0);
    conversacion.suscribir(oyente);
    conversacion.destruir();
    expect(conversacion.instantanea().escribiendo).toBe(false);
    expect(oyente).toHaveBeenCalledOnce();
    vi.runAllTimers();
    expect(textos(conversacion)).toHaveLength(2);
  });

  it('destruir() se puede llamar varias veces', () => {
    const oyente = vi.fn();
    conversacion.suscribir(oyente);
    const antes = conversacion.instantanea();
    conversacion.destruir();
    conversacion.destruir();
    expect(conversacion.instantanea()).toBe(antes);
    expect(oyente).not.toHaveBeenCalled();
    conversacion.preguntar(0);
    conversacion.destruir();
    expect(() => conversacion.destruir()).not.toThrow();
  });

  it('se puede volver a usar después de destruir()', () => {
    conversacion.preguntar(0);
    conversacion.destruir();
    conversacion.preguntar(1);
    expect(conversacion.instantanea().escribiendo).toBe(true);
    vi.runAllTimers();
    expect(conversacion.instantanea().escribiendo).toBe(false);
    expect(textos(conversacion).at(-1)).toBe(negociosDeEjemplo[0].preguntas[1].respuesta);
  });

  it('rechaza lo que no existe', () => {
    expect(() => conversacion.elegirNegocio('Taller')).toThrow(RangeError);
    expect(() => conversacion.preguntar(9)).toThrow(RangeError);
    expect(() => new Conversacion([])).toThrow(RangeError);
  });
});
