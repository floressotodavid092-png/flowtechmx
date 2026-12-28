import { describe, expect, it, vi } from 'vitest';
import { VerificadorTurnstile } from '../src/infraestructura/VerificadorTurnstile.js';

const crear = () => {
  let opciones;
  const turnstile = { render: vi.fn((_, o) => { opciones = o; return 'w1'; }), reset: vi.fn(), remove: vi.fn() };
  const cargar = vi.fn(async () => turnstile);
  return { turnstile, cargar, resolver: (c) => opciones.callback(c), verificador: new VerificadorTurnstile({ claveSitio: 'k', cargar }) };
};

describe('VerificadorTurnstile', () => {
  it('monta una sola vez y entrega el comprobante cuando llega', async () => {
    const { verificador, turnstile, resolver } = crear();
    await verificador.montar({});
    await verificador.montar({});
    const pedido = verificador.obtenerComprobante();
    resolver('abc');
    expect(await pedido).toBe('abc');
    expect(turnstile.render).toHaveBeenCalledOnce();
    verificador.reiniciar();
    expect(turnstile.reset).toHaveBeenCalledWith('w1');
  });

  it('destruir() quita el widget, suelta a quien espera y permite volver a montar', async () => {
    const { verificador, turnstile } = crear();
    await verificador.montar({});
    const pedido = verificador.obtenerComprobante();
    verificador.destruir();
    verificador.destruir();
    expect(await pedido).toBeNull();
    expect(turnstile.remove).toHaveBeenCalledOnce();
    await verificador.montar({});
    expect(turnstile.render).toHaveBeenCalledTimes(2);
  });

  it('si se destruye mientras carga, no pinta nada', async () => {
    const { verificador, turnstile } = crear();
    const montaje = verificador.montar({});
    verificador.destruir();
    await montaje;
    expect(turnstile.render).not.toHaveBeenCalled();
  });

  it('si el script no carga, regresa null y reintenta después', async () => {
    const cargar = vi.fn(async () => { throw new Error('bloqueado'); });
    const verificador = new VerificadorTurnstile({ claveSitio: 'k', cargar });
    await verificador.montar({});
    expect(await verificador.obtenerComprobante()).toBeNull();
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it('no espera para siempre', async () => {
    vi.useFakeTimers();
    const { turnstile } = crear();
    const verificador = new VerificadorTurnstile({ claveSitio: 'k', cargar: async () => turnstile, espera: 100 });
    await verificador.montar({});
    const pedido = verificador.obtenerComprobante();
    await vi.advanceTimersByTimeAsync(100);
    expect(await pedido).toBeNull();
    vi.useRealTimers();
  });
});
