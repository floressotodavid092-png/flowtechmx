// Se ejecuta después de `npm run build`: recuerda lo que falta antes de publicar.
import { AvisoPrivacidad } from '../src/nucleo/modelos/AvisoPrivacidad.js';

const pendientes = AvisoPrivacidad.pendientes();
if (pendientes.length > 0) {
  console.warn(`\n⚠  Al aviso de privacidad le falta: ${pendientes.join(', ')}.`);
  if (!AvisoPrivacidad.permiteFormulario(false)) {
    console.warn('   Esta versión NO muestra el formulario de contacto, solo el botón.\n');
  }
}
