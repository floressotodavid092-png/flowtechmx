import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReproductorLottie } from '../src/infraestructura/ReproductorLottie.js';

describe('ReproductorLottie', () => {
  let animacion;
  let calma;
  let observador;
  let ver;
  let reproductor;

  beforeEach(() => {
    animacion = {
      totalFrames: 100,
      play: vi.fn(),
      pause: vi.fn(),
      goToAndStop: vi.fn(),
      destroy: vi.fn(),
      addEventListener: vi.fn(),
    };
    calma = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
    observador = { observe: vi.fn(), disconnect: vi.fn() };
    reproductor = new ReproductorLottie({
      lottie: { loadAnimation: () => animacion },
      calma,
      crearObservador: (alCambiar) => {
        ver = (isIntersecting) => alCambiar([{ isIntersecting }]);
        return observador;
      },
    });
  });

  it('solo se mueve mientras está a la vista', () => {
    reproductor.montar({}, {});
    expect(animacion.play).not.toHaveBeenCalled();
    ver(true);
    expect(animacion.play).toHaveBeenCalledOnce();
    animacion.pause.mockClear();
    ver(false);
    expect(animacion.pause).toHaveBeenCalledOnce();
  });

  it('con movimiento reducido se queda en un cuadro fijo', () => {
    calma.matches = true;
    reproductor.montar({}, {});
    ver(true);
    expect(animacion.play).not.toHaveBeenCalled();
    expect(animacion.goToAndStop).toHaveBeenLastCalledWith(85, true);
  });

  it('inactiva se queda en el primer cuadro hasta que se activa', () => {
    const montada = reproductor.montar({}, {}, { activa: false });
    ver(true);
    expect(animacion.play).not.toHaveBeenCalled();
    montada.activar(true);
    expect(animacion.play).toHaveBeenCalledOnce();
    montada.activar(false);
    expect(animacion.goToAndStop).toHaveBeenLastCalledWith(0, true);
  });

  it('avisa una sola vez cuando el elemento está por verse, y se puede cancelar', () => {
    let entrar;
    const cercania = { observe: vi.fn(), disconnect: vi.fn() };
    const conCercania = new ReproductorLottie({
      crearObservadorDeCercania: (alCambiar) => {
        entrar = (isIntersecting) => alCambiar([{ isIntersecting }]);
        return cercania;
      },
    });
    const alCercano = vi.fn();
    const cancelar = conCercania.alAcercarse({}, alCercano);
    entrar(false);
    expect(alCercano).not.toHaveBeenCalled();
    entrar(true);
    entrar(true);
    expect(alCercano).toHaveBeenCalledOnce();
    cancelar();
    expect(cercania.disconnect).toHaveBeenCalled();
  });

  it('al destruir libera todo, una sola vez', () => {
    const montada = reproductor.montar({}, {});
    expect(reproductor.vivas).toBe(1);
    montada.destruir();
    montada.destruir();
    expect(reproductor.vivas).toBe(0);
    expect(animacion.destroy).toHaveBeenCalledOnce();
    expect(observador.disconnect).toHaveBeenCalledOnce();
    expect(calma.removeEventListener).toHaveBeenCalledOnce();
  });
});
