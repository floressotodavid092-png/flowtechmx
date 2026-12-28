import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Mensaje } from '../../nucleo/modelos/Mensaje.js';
import { Animacion } from '../componentes/Animacion.js';
import { habla } from '../componentes/animacionesDiferidas.js';

export function ChatDePrueba({ conversacion }) {
  const { negocio, mensajes, escribiendo } = useSyncExternalStore(conversacion.suscribir, conversacion.instantanea);
  const lista = useRef(null);

  useEffect(() => () => conversacion.destruir(), [conversacion]);

  useEffect(() => {
    lista.current.scrollTop = lista.current.scrollHeight;
  }, [mensajes, escribiendo]);

  const burbujas = mensajes.map(({ autor, texto }) => ({ texto, mia: autor === Mensaje.CLIENTE }));
  if (escribiendo) burbujas.push({ texto: 'Escribiendo…', mia: false });

  return (
    <section className="ancho prueba" id="prueba">
      <div>
        <h2>Pregúntale como si fueras tu cliente</h2>
        <p className="grande">Elige un negocio y toca una pregunta.</p>
        <div className="opciones">
          {conversacion.negocios.map(({ nombre }) => (
            <button key={nombre} type="button" aria-pressed={nombre === negocio.nombre} onClick={() => conversacion.elegirNegocio(nombre)}>
              {nombre}
            </button>
          ))}
        </div>
        <p className="nota">Es una simulación con precios y horarios de ejemplo.</p>
      </div>
      <div className="chat">
        <div className="chat-cabeza">
          <span>
            <Animacion datos={habla} activa={escribiendo} cuadroEnCalma={0} />
          </span>
          <strong>{negocio.cuenta}</strong>
        </div>
        <div className="mensajes" ref={lista} role="log" aria-label="Conversación" tabIndex={0}>
          {burbujas.map(({ texto, mia }, i) => (
            <p key={`${negocio.nombre}-${i}`} className={mia ? 'yo' : undefined}>{texto}</p>
          ))}
        </div>
        <div className="opciones">
          {negocio.preguntas.map(({ etiqueta }, i) => (
            <button key={i} type="button" onClick={() => conversacion.preguntar(i)}>{etiqueta}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
