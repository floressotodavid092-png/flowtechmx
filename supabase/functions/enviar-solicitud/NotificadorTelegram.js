import { Notificador } from '../../../src/nucleo/contratos/Notificador.js';
import { ErrorDeNotificacion } from '../../../src/nucleo/errores/ErrorDeNotificacion.js';

/** Avisa por Telegram. El mensaje de la persona no sale de Supabase. */
export class NotificadorTelegram extends Notificador {
  static #ESPERA = 3000;

  #token;
  #chatId;
  #pedir;

  constructor({ token, chatId, pedir }) {
    super();
    this.#token = token;
    this.#chatId = chatId;
    this.#pedir = pedir;
  }

  /** @throws {ErrorDeNotificacion} Si Telegram falla o tarda demasiado. */
  async avisar(solicitud) {
    const corte = new AbortController();
    const temporizador = setTimeout(() => corte.abort(), NotificadorTelegram.#ESPERA);
    let respuesta;
    try {
      respuesta = await this.#pedir(`https://api.telegram.org/bot${this.#token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Sin parse_mode: es texto plano y lo que escriba la persona no cambia el formato.
        body: JSON.stringify({
          chat_id: this.#chatId,
          text: NotificadorTelegram.#redactar(solicitud),
          link_preview_options: { is_disabled: true },
        }),
        signal: corte.signal,
      });
    } catch {
      // El error original puede traer la dirección, y con ella el token: no se conserva.
      throw new ErrorDeNotificacion(corte.signal.aborted ? 'Telegram tardó demasiado' : 'sin conexión con Telegram');
    } finally {
      clearTimeout(temporizador);
    }
    if (!respuesta.ok) throw new ErrorDeNotificacion(`Telegram respondió ${respuesta.status}`);
  }

  static #redactar({ nombre, tipoNegocio, whatsapp }) {
    const enUnaLinea = (texto) => texto.replace(/\s+/g, ' ');
    return [
      'Nueva solicitud en Flowtech',
      `Nombre: ${enUnaLinea(nombre)}`,
      `Tipo de negocio: ${enUnaLinea(tipoNegocio)}`,
      `WhatsApp: https://wa.me/52${whatsapp}`,
      'El mensaje completo está en Supabase.',
    ].join('\n');
  }
}
