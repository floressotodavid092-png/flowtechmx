import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import lottie from 'lottie-web/build/player/lottie_light';
import { ReproductorLottie } from './infraestructura/ReproductorLottie.js';
import { ContextoReproductor } from './interfaz/componentes/ContextoReproductor.js';
import { MuestraAnimaciones } from './interfaz/componentes/MuestraAnimaciones.js';
import './interfaz/estilos/colores.css';
import './interfaz/estilos/tipografia.css';

const reproductor = new ReproductorLottie({
  lottie,
  calma: window.matchMedia('(prefers-reduced-motion: reduce)'),
  crearObservador: (alCambiar) => new IntersectionObserver(alCambiar, { threshold: 0.25 }),
});

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <ContextoReproductor value={reproductor}>
      <MuestraAnimaciones />
    </ContextoReproductor>
  </StrictMode>,
);
