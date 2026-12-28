import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import lottie from 'lottie-web/build/player/lottie_light';
import { AlmacenNavegador } from './infraestructura/AlmacenNavegador.js';
import { Configuracion } from './infraestructura/Configuracion.js';
import { ReproductorLottie } from './infraestructura/ReproductorLottie.js';
import { negociosDeEjemplo } from './nucleo/modelos/negociosDeEjemplo.js';
import { serviciosDeFlowtech } from './nucleo/modelos/serviciosDeFlowtech.js';
import { Conversacion } from './nucleo/servicios/Conversacion.js';
import { Recorrido } from './nucleo/servicios/Recorrido.js';
import { Tema } from './nucleo/servicios/Tema.js';
import { ContextoReproductor } from './interfaz/componentes/ContextoReproductor.js';
import { Pagina } from './interfaz/componentes/Pagina.js';
import './interfaz/estilos/indice.css';

const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');
const configuracion = new Configuracion(import.meta.env);

const tema = new Tema(new AlmacenNavegador(() => window.localStorage), sistemaOscuro.matches);
const pintarTema = () => {
  document.documentElement.dataset.theme = tema.instantanea() === Tema.OSCURO ? 'dark' : 'light';
};
tema.suscribir(pintarTema);
sistemaOscuro.addEventListener('change', (cambio) => tema.seguirSistema(cambio.matches));
pintarTema();

const conversacion = new Conversacion(negociosDeEjemplo);
conversacion.mostrarEjemplo();

const reproductor = new ReproductorLottie({
  lottie,
  calma: window.matchMedia('(prefers-reduced-motion: reduce)'),
  crearObservador: (alCambiar) => new IntersectionObserver(alCambiar, { threshold: 0.25 }),
});

const recorrido = new Recorrido();
const raiz = createRoot(document.getElementById('raiz'));
const pintar = (reproductorListo) => raiz.render(
  <StrictMode>
    <ContextoReproductor value={reproductorListo}>
      <Pagina
        tema={tema}
        recorrido={recorrido}
        conversacion={conversacion}
        servicios={serviciosDeFlowtech}
        enlaceWhatsapp={configuracion.enlaceWhatsapp}
      />
    </ContextoReproductor>
  </StrictMode>,
);

// Lottie mide cada letra al montarse: sin la fuente cargada, el texto sale mal espaciado.
const fuenteLista = new Promise((resolver) => {
  const cargar = () => document.fonts.load('700 20px "Rethink Sans"').then(resolver, resolver);
  if (document.readyState === 'complete') cargar();
  else window.addEventListener('load', cargar, { once: true });
  setTimeout(resolver, 3000); // Si la fuente tarda, las animaciones salen de todos modos.
});

// El texto aparece de inmediato; las animaciones, cuando la fuente está lista.
flushSync(() => pintar(null));
fuenteLista.then(() => pintar(reproductor));

// El contenido no existe al cargar, así que los enlaces con # se atienden aquí.
if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
