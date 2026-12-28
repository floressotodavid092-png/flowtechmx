import { expect, it } from 'vitest';
import { etiquetasPara } from '../herramientas/etiquetasDelSitio.js';

it('arma las direcciones completas a partir de la variable', () => {
  const contenidos = etiquetasPara('https://flowtech.ejemplo.workers.dev/').map((e) => e.attrs.content ?? e.attrs.href);
  expect(contenidos).toContain('https://flowtech.ejemplo.workers.dev/');
  expect(contenidos).toContain('https://flowtech.ejemplo.workers.dev/compartir.png');
});

it('sin variable no pone nada y rechaza una dirección incompleta', () => {
  expect(etiquetasPara(undefined)).toEqual([]);
  expect(etiquetasPara('  ')).toEqual([]);
  expect(() => etiquetasPara('flowtech.mx')).toThrow('https://');
  expect(() => etiquetasPara('http://flowtech.mx')).toThrow('https://');
});
