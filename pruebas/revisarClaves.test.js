import { describe, expect, it } from 'vitest';
import { revisarClaves, variablesConSecretos } from '../herramientas/revisarClaves.js';

const jwt = (role) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.firma`;

describe('revisarClaves', () => {
  it('señala las claves secretas por el nombre de la variable', () => {
    expect(variablesConSecretos({
      VITE_A: 'sb_secret_abc123',
      VITE_B: jwt('service_role'),
      VITE_C: 'sb_publishable_abc',
      VITE_D: jwt('anon'),
      VITE_E: 'https://p.supabase.co',
      VITE_F: 'eyJ.no-es-json.x',
      SECRETA: 'sb_secret_abc123',
      DEV: false,
    })).toEqual(['VITE_A', 'VITE_B']);
  });

  it('detiene el build sin repetir el valor', () => {
    const revisar = () => revisarClaves().configResolved({ env: { VITE_CLAVE: 'sb_secret_valor123' } });
    expect(revisar).toThrow('VITE_CLAVE');
    try { revisar(); } catch (error) { expect(error.message).not.toContain('valor123'); }
  });
});
