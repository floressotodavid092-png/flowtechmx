import { expect, it } from 'vitest';
import { Servicio } from '../src/nucleo/modelos/Servicio.js';
import { serviciosDeFlowtech } from '../src/nucleo/modelos/serviciosDeFlowtech.js';

it('guarda sus datos y protege los beneficios', () => {
  const beneficios = ['uno'];
  const servicio = new Servicio({ nombre: 'N', descripcion: 'D', beneficios });
  beneficios.push('dos');
  expect([servicio.nombre, servicio.descripcion]).toEqual(['N', 'D']);
  expect(servicio.beneficios).toEqual(['uno']);
  expect(() => servicio.beneficios.push('tres')).toThrow(TypeError);
});

it('trae los cinco servicios, con beneficios en el principal', () => {
  expect(serviciosDeFlowtech).toHaveLength(5);
  expect(serviciosDeFlowtech[0].beneficios).toHaveLength(5);
});
