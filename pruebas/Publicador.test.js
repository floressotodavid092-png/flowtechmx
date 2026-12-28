import { expect, it, vi } from 'vitest';
import { Publicador } from '../src/nucleo/servicios/Publicador.js';

it('avisa a los suscritos hasta que cancelan', () => {
  const publicador = new Publicador();
  const oyente = vi.fn();
  const cancelar = publicador.suscribir(oyente);
  publicador.avisar();
  cancelar();
  publicador.avisar();
  expect(oyente).toHaveBeenCalledTimes(1);
});
