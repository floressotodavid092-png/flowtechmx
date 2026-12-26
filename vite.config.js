import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Permite escribir JSX dentro de archivos .js
const jsxEnJs = { name: 'jsx-en-js', enforce: 'pre', async transform(codigo, id) {
  if (!/\/src\/.*\.js$/.test(id.split('?')[0])) return null;
  const { transformWithOxc } = await import('vite');
  return transformWithOxc(codigo, id, { lang: 'jsx', jsx: { runtime: 'automatic' } });
} };

export default defineConfig({
  plugins: [jsxEnJs, react()],
  optimizeDeps: { rolldownOptions: { moduleTypes: { '.js': 'jsx' } } },
});
