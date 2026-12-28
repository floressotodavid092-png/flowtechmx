import { ErrorDeConfiguracion } from '../../../src/nucleo/errores/ErrorDeConfiguracion.js';
import { ConfiguracionFuncion } from './ConfiguracionFuncion.js';
import { LimitadorIntentos } from './LimitadorIntentos.js';
import { ManejadorSolicitud } from './ManejadorSolicitud.js';
import { NotificadorTelegram } from './NotificadorTelegram.js';
import { RepositorioPostgres } from './RepositorioPostgres.js';
import { ValidadorTurnstile } from './ValidadorTurnstile.js';

/**
 * Arma la función con sus secretos. Si falta uno obligatorio, todos los envíos se rechazan.
 * Los de Telegram son opcionales.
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

  const { url, claveSecreta, claveTurnstile, sal, origenes, dominios, telegram } = configuracion;
  if (!telegram) console.warn('Sin aviso por Telegram: falta TELEGRAM_TOKEN o TELEGRAM_CHAT_ID.');
  const manejador = new ManejadorSolicitud({
    origenes,
    limitador: new LimitadorIntentos({ url, clave: claveSecreta, sal, pedir }),
    validador: new ValidadorTurnstile({ clave: claveTurnstile, dominios, pedir }),
    repositorio: new RepositorioPostgres({ url, clave: claveSecreta, pedir }),
    notificador: telegram && new NotificadorTelegram({ ...telegram, pedir }),
  });
  return (peticion) => manejador.atender(peticion);
}
