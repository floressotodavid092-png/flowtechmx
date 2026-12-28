// Se ejecuta después de `npm run build`: recuerda lo que impide publicar.
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';

const pendientes = AvisoPrivacidad.pendientes();
if (pendientes.length > 0) {
  console.warn(`\n⚠  NO PUBLICAR TODAVÍA: al aviso de privacidad le falta ${pendientes.join(', ')}.\n`);
}
