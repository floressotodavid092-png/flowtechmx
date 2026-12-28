import { describe, expect, it } from 'vitest';
import { Solicitud } from '../src/nucleo/modelos/Solicitud.js';

const buena = {
  nombre: 'Ana López',
  whatsapp: '55 1234 5678',
  tipoNegocio: 'Estética',
  mensaje: 'Quiero agendar citas solas.',
  avisoAceptado: true,
};

describe('Solicitud', () => {
  it('acepta datos correctos', () => {
    expect(new Solicitud(buena).errores()).toEqual({});
    expect(new Solicitud(buena).esValida()).toBe(true);
  });

  it('deja el WhatsApp en 10 dígitos', () => {
    for (const whatsapp of ['55-1234-5678', '+52 55 1234 5678', '525512345678', '(55) 1234.5678']) {
      expect(new Solicitud({ ...buena, whatsapp }).whatsapp).toBe('5512345678');
    }
  });

  it.each([
    ['nombre', '   '],
    ['nombre', 'a'.repeat(81)],
    ['whatsapp', '12345'],
    ['whatsapp', '55abc45678'],
    ['tipoNegocio', ''],
    ['mensaje', 'hola'],
    ['mensaje', 'a'.repeat(1001)],
    ['avisoAceptado', 'sí'],
  ])('señala el campo %s cuando falla', (campo, valor) => {
    const solicitud = new Solicitud({ ...buena, [campo]: valor });
    expect(Object.keys(solicitud.errores())).toEqual([campo]);
    expect(solicitud.esValida()).toBe(false);
  });

  it('señala todos los campos si no recibe datos', () => {
    expect(Object.keys(new Solicitud().errores())).toEqual(
      ['nombre', 'whatsapp', 'tipoNegocio', 'mensaje', 'avisoAceptado'],
    );
  });
});
