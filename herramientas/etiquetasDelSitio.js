/**
 * Etiquetas que necesitan la dirección completa del sitio. Sale de `VITE_URL_SITIO`.
 * @param {string | undefined} direccion
 * @returns {object[]} Etiquetas para `<head>`. Vacío si no hay dirección.
 * @throws {Error} Si la dirección no empieza con https.
 */
export function etiquetasPara(direccion) {
  const texto = direccion?.trim();
  if (!texto) return [];
  if (!URL.canParse(texto) || new URL(texto).protocol !== 'https:') {
    throw new Error('VITE_URL_SITIO debe ser una dirección completa que empiece con https://');
  }
  const sitio = `${new URL(texto).origin}/`;
  const meta = (property, content) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' });
  return [
    { tag: 'link', attrs: { rel: 'canonical', href: sitio }, injectTo: 'head' },
    meta('og:url', sitio),
    meta('og:image', `${sitio}compartir.png`),
    meta('og:image:width', '1200'),
    meta('og:image:height', '630'),
    meta('og:image:alt', 'Flowtech.mx: tu negocio contesta, aunque tú estés ocupado'),
  ];
}

/** Complemento de Vite que las pone en index.html. */
export function etiquetasDelSitio() {
  let etiquetas = [];
  return {
    name: 'etiquetas-del-sitio',
    configResolved({ env, command, logger }) {
      etiquetas = etiquetasPara(env.VITE_URL_SITIO);
      if (command === 'build' && etiquetas.length === 0) {
        logger.warn('Falta VITE_URL_SITIO: al compartir el enlace no saldrá la imagen.');
      }
    },
    transformIndexHtml: () => etiquetas,
  };
}
