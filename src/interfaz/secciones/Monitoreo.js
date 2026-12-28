import { Animacion } from '../componentes/Animacion.js';
import { aviso } from '../componentes/animacionesDiferidas.js';

export function Monitoreo() {
  return (
    <section className="cian" id="monitoreo">
      <div className="ancho dos">
        <Animacion datos={aviso} etiqueta="El precio de la competencia baja de 499 a 429 pesos y llega un aviso" />
        <div>
          <h2>Entérate cuando tu competencia baja el precio</h2>
          <p className="grande">Tú eliges los productos. Nosotros vigilamos sus publicaciones en Mercado Libre y te avisamos por Telegram.</p>
          <p className="botones"><a className="boton negro" href="#contacto">Quiero monitoreo</a></p>
        </div>
      </div>
    </section>
  );
}
