/** Complemento de Vite: pide la fuente principal desde el inicio, para que el texto no brinque. */
export function precargarFuente() {
  return {
    name: 'precargar-fuente',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_, { bundle }) => Object.keys(bundle)
        .filter((archivo) => /rethink-sans-latin-wght-normal.*\.woff2$/.test(archivo))
        .map((archivo) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${archivo}`, crossorigin: true },
          injectTo: 'head',
        })),
    },
  };
}
