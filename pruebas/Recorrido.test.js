import { describe, expect, it, vi } from 'vitest';
import { Recorrido } from '../src/nucleo/servicios/Recorrido.js';

describe('Recorrido', () => {
  it('avanza y se detiene en el último paso', () => {
    const recorrido = new Recorrido();
    expect(recorrido.esUltimo()).toBe(false);
    recorrido.siguiente();
    recorrido.siguiente();
    recorrido.siguiente();
    expect(recorrido.instantanea()).toEqual({ paso: 2, esUltimo: true });
  });

  it('va a un paso y salta al final', () => {
    const recorrido = new Recorrido();
    recorrido.irA(1);
    expect(recorrido.instantanea().paso).toBe(1);
    recorrido.saltar();
    expect(recorrido.esUltimo()).toBe(true);
  });

  it('rechaza pasos que no existen', () => {
    const recorrido = new Recorrido();
    for (const paso of [-1, 3, 1.5, '1']) expect(() => recorrido.irA(paso)).toThrow(RangeError);
  });

  it('solo cambia la instantánea y avisa cuando cambia el paso', () => {
    const recorrido = new Recorrido();
    const oyente = vi.fn();
    recorrido.suscribir(oyente);
    const antes = recorrido.instantanea();
    recorrido.irA(0);
    expect(recorrido.instantanea()).toBe(antes);
    expect(oyente).not.toHaveBeenCalled();
    recorrido.siguiente();
    expect(recorrido.instantanea()).not.toBe(antes);
    expect(oyente).toHaveBeenCalledOnce();
  });
});
