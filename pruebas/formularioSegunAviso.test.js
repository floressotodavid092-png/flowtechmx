import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Contacto } from '../src/interfaz/secciones/Contacto.js';
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';

const original = { RESPONSABLE: AvisoPrivacidad.RESPONSABLE, CONTACTO: AvisoPrivacidad.CONTACTO };
const llenar = (RESPONSABLE, CONTACTO) => Object.assign(AvisoPrivacidad, { RESPONSABLE, CONTACTO });
const pintar = (enDesarrollo) => renderToStaticMarkup(createElement(Contacto, {
  enlaceWhatsapp: null,
  contacto: null,
  conFormulario: AvisoPrivacidad.permiteFormulario(enDesarrollo),
}));

describe('formulario según el aviso de privacidad', () => {
  afterEach(() => Object.assign(AvisoPrivacidad, original));

  it.each([[null, null], ['Nombre', null], [null, 'correo@ejemplo.mx']])(
    'compilada, con responsable %s y contacto %s, solo deja el botón de Instagram',
    (responsable, contacto) => {
      llenar(responsable, contacto);
      const html = pintar(false);
      expect(html).not.toContain('formulario');
      expect(html).toContain('href="https://www.instagram.com/flowtech.mx"');
    },
  );

  it('en desarrollo se sigue viendo aunque falten', () => {
    llenar(null, null);
    expect(pintar(true)).toContain('class="formulario"');
  });

  it('compilada, con los dos datos, se muestra', () => {
    llenar('Nombre', 'correo@ejemplo.mx');
    expect(pintar(false)).toContain('class="formulario"');
  });
});
