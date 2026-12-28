import { expect, it } from 'vitest';
import { Configuracion } from '../src/infraestructura/Configuracion.js';

it('arma el enlace solo con un número válido', () => {
  expect(new Configuracion({ VITE_WHATSAPP: '5215512345678' }).enlaceWhatsapp).toBe('https://wa.me/5215512345678');
  for (const VITE_WHATSAPP of [undefined, '', 'abc', '55 1234']) {
    expect(new Configuracion({ VITE_WHATSAPP }).enlaceWhatsapp).toBeNull();
  }
});
