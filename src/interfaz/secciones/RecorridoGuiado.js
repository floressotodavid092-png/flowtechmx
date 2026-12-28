import { useRef, useSyncExternalStore } from 'react';
import anuncio from '../../recursos/animaciones/anuncio.json';
import chat from '../../recursos/animaciones/chat.json';
import cita from '../../recursos/animaciones/cita.json';
import habla from '../../recursos/animaciones/habla.json';
import { Animacion } from '../componentes/Animacion.js';

const PANTALLAS = [
  {
    titulo: 'Ven tu anuncio',
    texto: 'Tu cliente lo encuentra en Facebook o Instagram y con un toque abre tu WhatsApp.',
    dibujo: <Animacion datos={anuncio} etiqueta="Alguien toca el botón Enviar mensaje de un anuncio" />,
  },
  {
    titulo: 'El agente responde',
    texto: 'Entiende lo que le escriben, contesta con la información de tu negocio y ofrece un horario.',
    dibujo: (
      <div className="capas" role="img" aria-label="Un robot contesta varios mensajes">
        <Animacion datos={chat} />
        <Animacion datos={habla} clase="habla" />
      </div>
    ),
  },
  {
    titulo: 'Tú recibes la cita',
    texto: 'Queda en tu agenda con nombre, servicio y hora. Tú solo llegas a atender.',
    dibujo: <Animacion datos={cita} etiqueta="Una cita aparece marcada en la agenda" />,
  },
];

const irAlChat = () => document.getElementById('prueba').scrollIntoView();

export function RecorridoGuiado({ recorrido }) {
  const { paso, esUltimo } = useSyncExternalStore(recorrido.suscribir, recorrido.instantanea);
  const pistas = useRef(null);

  const mostrarPasoActual = () => {
    const { clientWidth } = pistas.current;
    pistas.current.scrollTo({ left: recorrido.instantanea().paso * clientWidth });
  };

  const avanzar = () => {
    if (esUltimo) {
      irAlChat();
      return;
    }
    recorrido.siguiente();
    mostrarPasoActual();
  };

  const alDesplazar = () => {
    const { scrollLeft, clientWidth } = pistas.current;
    recorrido.irA(Math.round(scrollLeft / clientWidth));
  };

  return (
    <section className="franja" id="como">
      <div className="ancho">
        <h2>Del anuncio a la cita en tres pasos</h2>
        <div className="recorrido" role="group" aria-label="Cómo funciona">
          <div className="pistas" tabIndex={0} ref={pistas} onScroll={alDesplazar}>
            {PANTALLAS.map(({ titulo, texto, dibujo }) => (
              <article key={titulo}>
                {dibujo}
                <div>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mandos">
            <button type="button" className="texto saltar" onClick={irAlChat} style={{ visibility: esUltimo ? 'hidden' : 'visible' }}>
              Saltar
            </button>
            <div className="puntos">
              {PANTALLAS.map(({ titulo }, i) => (
                <button
                  key={titulo}
                  type="button"
                  aria-label={`Paso ${i + 1}`}
                  aria-current={i === paso}
                  onClick={() => {
                    recorrido.irA(i);
                    mostrarPasoActual();
                  }}
                >
                  <i />
                </button>
              ))}
            </div>
            <button type="button" className="boton siguiente" onClick={avanzar}>
              {esUltimo ? 'Pruébalo' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
