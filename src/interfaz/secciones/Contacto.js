import { FormularioContacto } from '../componentes/FormularioContacto.js';

export function Contacto({ enlaceWhatsapp, contacto, conFormulario }) {
  return (
    <section className="cian cierre" id="contacto">
      <div className="ancho">
        <h2>Cuéntanos qué quieres dejar de hacer a mano</h2>
        <p className="botones">
          <a className="boton negro" href={enlaceWhatsapp ?? 'https://www.instagram.com/flowtech.mx'}>Escríbenos</a>
        </p>
        {conFormulario && <FormularioContacto contacto={contacto} />}
      </div>
    </section>
  );
}
