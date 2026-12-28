import agente from '../../recursos/animaciones/agente.json';
import robot from '../../recursos/animaciones/robot.json';
import { Animacion } from '../componentes/Animacion.js';

export function Portada({ enlaceWhatsapp }) {
  return (
    <section className="portada" id="inicio">
      <div>
        <h1>Tu negocio contesta, aunque tú estés ocupado</h1>
        <p className="grande">Ponemos un agente de inteligencia artificial en tu WhatsApp. Responde dudas, da precios y agenda citas mientras tú atiendes.</p>
        <p className="botones">
          <a className="boton" href={enlaceWhatsapp ?? '#prueba'}>Probar el agente</a>
          <a className="boton linea" href="#contacto">Pedir cotización</a>
        </p>
      </div>
      <div className="capas heroe" role="img" aria-label="Un robot flota junto a un celular donde el agente agenda una cita">
        <Animacion datos={agente} />
        <Animacion datos={robot} clase="robot" />
      </div>
    </section>
  );
}
