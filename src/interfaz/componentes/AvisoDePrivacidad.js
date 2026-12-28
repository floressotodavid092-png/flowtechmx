import { AvisoPrivacidad } from '../../nucleo/modelos/AvisoPrivacidad.js';

const pendiente = (valor, que) => valor ?? <mark>[PENDIENTE: {que}]</mark>;

/** Texto del aviso. Si cambia, cambia también `AvisoPrivacidad.VERSION`. */
export function AvisoDePrivacidad() {
  return (
    <details className="aviso">
      <summary>Leer el aviso de privacidad</summary>
      <p>Responsable de tus datos: {pendiente(AvisoPrivacidad.RESPONSABLE, 'responsable')}.</p>
      <p>Pedimos tu nombre, WhatsApp, tipo de negocio y mensaje solo para contestarte y cotizar. No los vendemos.</p>
      <p>Los guardamos con Supabase. La página se publica con Cloudflare, que recibe la dirección de tu conexión, y su servicio Turnstile revisa que no seas un robot. Cuando llega tu solicitud, nos avisamos por Telegram con tu nombre, tipo de negocio y WhatsApp. Para evitar abusos guardamos hasta 24 horas una huella cifrada de tu conexión.</p>
      <p>Guardamos tu solicitud como máximo {pendiente(AvisoPrivacidad.PLAZO_DE_GUARDADO, 'tiempo de guardado')}; después se borra sola.</p>
      <p>Para ver, corregir o borrar tus datos, u oponerte a su uso, escribe a {pendiente(AvisoPrivacidad.CONTACTO, 'contacto')}.</p>
      <p>Versión: {AvisoPrivacidad.VERSION}</p>
    </details>
  );
}
