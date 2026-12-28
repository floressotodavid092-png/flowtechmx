import { expect, it } from 'vitest';
import { Configuracion } from '../src/infraestructura/Configuracion.js';

it('arma el enlace solo con un número válido', () => {
  expect(new Configuracion({ VITE_WHATSAPP: '5215512345678' }).enlaceWhatsapp).toBe('https://wa.me/5215512345678');
  for (const VITE_WHATSAPP of [undefined, '', 'abc', '55 1234']) {
    expect(new Configuracion({ VITE_WHATSAPP }).enlaceWhatsapp).toBeNull();
  }
});

it('dice qué variables del formulario faltan', () => {
  expect(() => new Configuracion({ VITE_SUPABASE_URL: 'https://p.supabase.co' }).formulario)
    .toThrow('Falta configurar: VITE_SUPABASE_CLAVE_PUBLICA, VITE_TURNSTILE_CLAVE_SITIO.');
  const completa = { VITE_SUPABASE_URL: 'u', VITE_SUPABASE_CLAVE_PUBLICA: 'c', VITE_TURNSTILE_CLAVE_SITIO: 's' };
  expect(new Configuracion(completa).formulario).toEqual({ url: 'u', clave: 'c', claveSitio: 's' });
});
