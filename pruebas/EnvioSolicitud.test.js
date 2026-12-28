import { describe, expect, it, vi } from 'vitest';
import { RepositorioSolicitudes } from '../src/nucleo/contratos/RepositorioSolicitudes.js';
import { ErrorDeEnvio } from '../src/nucleo/errores/ErrorDeEnvio.js';
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';
import { EnvioSolicitud } from '../src/nucleo/servicios/EnvioSolicitud.js';

const datos = { nombre: 'Ana', whatsapp: '5512345678', tipoNegocio: 'Spa', mensaje: 'Quiero citas.', avisoAceptado: true };

class RepositorioFalso extends RepositorioSolicitudes {
  guardadas = [];
  fallo = null;
  async guardar(solicitud) {
    if (this.fallo) throw this.fallo;
    this.guardadas.push(solicitud);
  }
}

describe('EnvioSolicitud', () => {
  it('pasa por enviando y termina enviado, con la versión vigente del aviso', async () => {
    const repositorio = new RepositorioFalso();
    const envio = new EnvioSolicitud(repositorio);
    const estados = [];
    envio.suscribir(() => estados.push(envio.instantanea().estado));
    await envio.enviar(datos);
    expect(estados).toEqual(['enviando', 'enviado']);
    expect(repositorio.guardadas[0].versionAviso).toBe(AvisoPrivacidad.VERSION);
  });

  it('con datos malos señala los campos y no llama al repositorio', async () => {
    const repositorio = new RepositorioFalso();
    const envio = new EnvioSolicitud(repositorio);
    await envio.enviar({ ...datos, whatsapp: '1', avisoAceptado: false });
    expect(Object.keys(envio.instantanea().errores)).toEqual(['whatsapp', 'avisoAceptado']);
    expect(repositorio.guardadas).toHaveLength(0);
  });

  it('no envía dos veces', async () => {
    const repositorio = new RepositorioFalso();
    const envio = new EnvioSolicitud(repositorio);
    await Promise.all([envio.enviar(datos), envio.enviar(datos)]);
    await envio.enviar(datos);
    expect(repositorio.guardadas).toHaveLength(1);
  });

  it('guarda el motivo del fallo y permite reintentar', async () => {
    const repositorio = new RepositorioFalso();
    repositorio.fallo = new ErrorDeEnvio(ErrorDeEnvio.LIMITE);
    const envio = new EnvioSolicitud(repositorio);
    await envio.enviar(datos);
    expect(envio.instantanea()).toMatchObject({ estado: 'error', motivo: 'limite' });
    repositorio.fallo = null;
    await envio.enviar(datos);
    expect(envio.instantanea().estado).toBe('enviado');
  });

  it('no se queda enviando ni esconde un error de programación', async () => {
    const repositorio = new RepositorioFalso();
    repositorio.fallo = new TypeError('mal');
    const envio = new EnvioSolicitud(repositorio);
    await expect(envio.enviar(datos)).rejects.toThrow(TypeError);
    expect(envio.instantanea()).toMatchObject({ estado: 'error', motivo: 'servidor' });
  });
});
