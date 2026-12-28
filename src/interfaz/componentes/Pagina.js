import { Barra } from '../secciones/Barra.js';
import { ChatDePrueba } from '../secciones/ChatDePrueba.js';
import { Contacto } from '../secciones/Contacto.js';
import { Dudas } from '../secciones/Dudas.js';
import { FormaDeTrabajo } from '../secciones/FormaDeTrabajo.js';
import { Monitoreo } from '../secciones/Monitoreo.js';
import { PieDePagina } from '../secciones/PieDePagina.js';
import { Portada } from '../secciones/Portada.js';
import { RecorridoGuiado } from '../secciones/RecorridoGuiado.js';
import { Servicios } from '../secciones/Servicios.js';

/** Ordena las secciones y les reparte los objetos que usan. */
export function Pagina({ tema, recorrido, conversacion, servicios, enlaceWhatsapp, contacto, conFormulario }) {
  return (
    <>
      <Barra tema={tema} />
      <main>
        <Portada enlaceWhatsapp={enlaceWhatsapp} />
        <RecorridoGuiado recorrido={recorrido} />
        <ChatDePrueba conversacion={conversacion} />
        <Monitoreo />
        <Servicios servicios={servicios} />
        <FormaDeTrabajo />
        <Dudas />
        <Contacto enlaceWhatsapp={enlaceWhatsapp} contacto={contacto} conFormulario={conFormulario} />
      </main>
      <PieDePagina />
    </>
  );
}
