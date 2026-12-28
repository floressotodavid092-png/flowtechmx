import { useState } from 'react';
import { Animacion } from './Animacion.js';
import agente from '../../recursos/animaciones/agente.json';
import anuncio from '../../recursos/animaciones/anuncio.json';
import aviso from '../../recursos/animaciones/aviso.json';
import chat from '../../recursos/animaciones/chat.json';
import cita from '../../recursos/animaciones/cita.json';
import habla from '../../recursos/animaciones/habla.json';
import robot from '../../recursos/animaciones/robot.json';
import '../estilos/muestra.css';

const TODAS = { agente, robot, anuncio, chat, habla, cita, aviso };

/** Pantalla temporal de la etapa 3. Se quita en la etapa 4. */
export function MuestraAnimaciones() {
  const [montadas, setMontadas] = useState(true);
  return (
    <main className="muestra">
      <h1>Flowtech.mx</h1>
      <button type="button" onClick={() => setMontadas(!montadas)}>
        {montadas ? 'Desmontar' : 'Montar'} animaciones
      </button>
      {montadas && Object.entries(TODAS).map(([nombre, datos]) => (
        <figure key={nombre}>
          <Animacion datos={datos} etiqueta={`Animación ${nombre}`} />
          <figcaption>{nombre}.json</figcaption>
        </figure>
      ))}
    </main>
  );
}
