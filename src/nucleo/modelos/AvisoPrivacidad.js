/**
 * Versión vigente del aviso de privacidad y los datos que todavía faltan.
 * Cambia `VERSION` cada vez que cambie el texto del aviso.
 */
export class AvisoPrivacidad {
  static VERSION = 'borrador-2026-12-28-cloudflare';

  // PENDIENTE: llenar antes de publicar. `null` significa que falta.
  static RESPONSABLE = null;
  static CONTACTO = null;
  static PLAZO_DE_GUARDADO = null;

  /** @returns {string[]} Lo que falta por llenar. */
  static pendientes() {
    return [
      ['responsable', AvisoPrivacidad.RESPONSABLE],
      ['contacto', AvisoPrivacidad.CONTACTO],
      ['tiempo de guardado', AvisoPrivacidad.PLAZO_DE_GUARDADO],
    ].filter(([, valor]) => !valor).map(([nombre]) => nombre);
  }
}
