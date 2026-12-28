import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const carpeta = fileURLToPath(new URL('../src/nucleo', import.meta.url));
const archivos = readdirSync(carpeta, { recursive: true }).filter((a) => a.endsWith('.js'));

it.each(archivos)('%s no depende de React, el navegador ni Vite', (archivo) => {
  const codigo = readFileSync(join(carpeta, archivo), 'utf8');
  expect(codigo).not.toMatch(/from\s+['"](react|react-dom|vite)\b|\b(window|document|localStorage)\b|import\.meta/);
});
