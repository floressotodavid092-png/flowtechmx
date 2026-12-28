import { ErrorDeConfiguracion } from '../../../src/nucleo/errores/ErrorDeConfiguracion.js';
import { ConfiguracionFuncion } from './ConfiguracionFuncion.js';
import { LimitadorIntentos } from './LimitadorIntentos.js';
import { ManejadorSolicitud } from './ManejadorSolicitud.js';
import { RepositorioPostgres } from './RepositorioPostgres.js';
import { ValidadorTurnstile } from './ValidadorTurnstile.js';

/**
 * Arma la función con sus secretos. Si falta alguno, todos los envíos se rechazan.
 * @param {Record<string, string | undefined>} variables
 * @param {typeof fetch} pedir
 * @returns {(peticion: Request) => Promise<Response>}
 */
export function crearManejador(variables, pedir) {
  let configuracion;
  try {
    configuracion = new ConfiguracionFuncion(variables);
  } catch (error) {
    if (!(error instanceof ErrorDeConfiguracion)) throw error;
    console.error(error.message);
    return async () => Response.json({ ok: false }, { status: 503 });
  }

  const { url, claveSecreta, claveTurnstile, sal, origenes } = configuracion;
  const manejador = new ManejadorSolicitud({
    origenes,
    limitador: new LimitadorIntentos({ url, clave: claveSecreta, sal, pedir }),
    validador: new ValidadorTurnstile({ clave: claveTurnstile, pedir }),
    repositorio: new RepositorioPostgres({ url, clave: claveSecreta, pedir }),
  });
  return (peticion) => manejador.atender(peticion);
}
