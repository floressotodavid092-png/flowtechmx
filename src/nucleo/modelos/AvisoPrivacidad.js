/**
 * Versión vigente del aviso de privacidad y los datos que todavía faltan.
 * Cambia `VERSION` cada vez que cambie el texto del aviso.
 */
export class AvisoPrivacidad {
  static VERSION = 'borrador-2026-12-28-12meses';

  // PENDIENTE: llenar antes de publicar. `null` significa que falta.
  static RESPONSABLE = null;
  static CONTACTO = null;
  static PLAZO_DE_GUARDADO = '12 meses'; // Lo cumple una tarea diaria en la base.

  /**
   * No se piden datos sin decir quién responde por ellos y cómo contactarle.
   * En desarrollo el formulario se ve siempre.
   * @param {boolean} enDesarrollo
   * @returns {boolean}
   */
  static permiteFormulario(enDesarrollo) {
    return enDesarrollo || Boolean(AvisoPrivacidad.RESPONSABLE && AvisoPrivacidad.CONTACTO);
  }

  /** @returns {string[]} Lo que falta por llenar. */
  static pendientes() {
    return [
      ['responsable', AvisoPrivacidad.RESPONSABLE],
      ['contacto', AvisoPrivacidad.CONTACTO],
      ['tiempo de guardado', AvisoPrivacidad.PLAZO_DE_GUARDADO],
    ].filter(([, valor]) => !valor).map(([nombre]) => nombre);
  }
}
