import { RepositorioSolicitudes } from '../../../src/nucleo/contratos/RepositorioSolicitudes.js';
import { ErrorDeEnvio } from '../../../src/nucleo/errores/ErrorDeEnvio.js';

/** Guarda solicitudes en la base, desde el servidor. */
export class RepositorioPostgres extends RepositorioSolicitudes {
  #url;
  #clave;
  #pedir;

  constructor({ url, clave, pedir }) {
    super();
    this.#url = url;
    this.#clave = clave;
    this.#pedir = pedir;
  }

  async guardar(solicitud) {
    const respuesta = await this.#pedir(`${this.#url}/rest/v1/rpc/guardar_solicitud`, {
      method: 'POST',
      headers: { apikey: this.#clave, 'content-type': 'application/json' },
      body: JSON.stringify({
        p_nombre: solicitud.nombre,
        p_whatsapp: solicitud.whatsapp,
        p_tipo_negocio: solicitud.tipoNegocio,
        p_mensaje: solicitud.mensaje,
        p_aviso_aceptado: solicitud.avisoAceptado,
        p_version_aviso: solicitud.versionAviso,
      }),
    });
    if (!respuesta.ok) throw new ErrorDeEnvio(ErrorDeEnvio.SERVIDOR);
    if ((await respuesta.json()) !== true) throw new ErrorDeEnvio(ErrorDeEnvio.LIMITE);
  }
}
