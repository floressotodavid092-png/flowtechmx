/** Todo lo que empieza con VITE_ termina publicado: aquí no puede haber claves secretas. */

const esDeServiceRole = (texto) => [...texto.matchAll(/eyJ[\w-]*\.([\w-]+)\.[\w-]*/g)].some(([, cuerpo]) => {
  try {
    return JSON.parse(Buffer.from(cuerpo, 'base64url').toString()).role === 'service_role';
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return false;
  }
});

/**
 * @param {Record<string, unknown>} variables
 * @returns {string[]} Nombres de las variables con una clave secreta. Nunca sus valores.
 */
export function variablesConSecretos(variables) {
  return Object.entries(variables)
    .filter(([nombre, valor]) => nombre.startsWith('VITE_') && typeof valor === 'string')
    .filter(([, valor]) => valor.includes('sb_secret_') || esDeServiceRole(valor))
    .map(([nombre]) => nombre);
}

/** Complemento de Vite que detiene `vite build` si encuentra una. */
export function revisarClaves() {
  return {
    name: 'revisar-claves',
    apply: 'build',
    configResolved({ env }) {
      const malas = variablesConSecretos(env);
      if (malas.length > 0) {
        throw new Error(`Hay una clave secreta en ${malas.join(', ')}. Quítala y cámbiala por la pública.`);
      }
    },
  };
}
