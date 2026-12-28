import { describe, expect, it, vi } from 'vitest';
import { RepositorioSupabase } from '../src/infraestructura/RepositorioSupabase.js';
import { Solicitud } from '../src/nucleo/modelos/Solicitud.js';

const solicitud = new Solicitud({ nombre: 'Ana', whatsapp: '5512345678' });

const crear = (pedir, comprobante = 'abc') => {
  const verificador = { obtenerComprobante: async () => comprobante, reiniciar: vi.fn() };
  return { verificador, repositorio: new RepositorioSupabase({ url: 'https://p.supabase.co/', clave: 'publica', pedir, verificador }) };
};

describe('RepositorioSupabase', () => {
  it('llama a la función con el comprobante y lo descarta', async () => {
    const pedir = vi.fn(async () => new Response(null, { status: 201 }));
    const { repositorio, verificador } = crear(pedir);
    await repositorio.guardar(solicitud);
    const [url, opciones] = pedir.mock.calls[0];
    expect(url).toBe('https://p.supabase.co/functions/v1/enviar-solicitud');
    expect(opciones.headers.apikey).toBe('publica');
    expect(JSON.parse(opciones.body)).toMatchObject({ nombre: 'Ana', comprobante: 'abc' });
    expect(verificador.reiniciar).toHaveBeenCalledOnce();
  });

  it.each([[400, 'datos'], [403, 'verificacion'], [429, 'limite'], [500, 'servidor'], [503, 'servidor'], [404, 'servidor']])(
    'traduce la respuesta %i',
    async (status, motivo) => {
      const { repositorio } = crear(async () => new Response(null, { status }));
      await expect(repositorio.guardar(solicitud)).rejects.toMatchObject({ motivo });
    },
  );

  it('sin red es un fallo del servidor', async () => {
    const { repositorio } = crear(async () => { throw new TypeError('sin red'); });
    await expect(repositorio.guardar(solicitud)).rejects.toMatchObject({ motivo: 'servidor' });
  });

  it('sin comprobante no llama a la función', async () => {
    const pedir = vi.fn();
    const { repositorio } = crear(pedir, null);
    await expect(repositorio.guardar(solicitud)).rejects.toMatchObject({ motivo: 'verificacion' });
    expect(pedir).not.toHaveBeenCalled();
  });
});
