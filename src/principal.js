import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AlmacenNavegador } from './infraestructura/AlmacenNavegador.js';
import { CargadorTurnstile } from './infraestructura/CargadorTurnstile.js';
import { Configuracion } from './infraestructura/Configuracion.js';
import { ReproductorLottie } from './infraestructura/ReproductorLottie.js';
import { RepositorioSupabase } from './infraestructura/RepositorioSupabase.js';
import { VerificadorTurnstile } from './infraestructura/VerificadorTurnstile.js';
import { ErrorDeConfiguracion } from './nucleo/errores/ErrorDeConfiguracion.js';
import { AvisoPrivacidad } from './nucleo/modelos/AvisoPrivacidad.js';
import { negociosDeEjemplo } from './nucleo/modelos/negociosDeEjemplo.js';
import { serviciosDeFlowtech } from './nucleo/modelos/serviciosDeFlowtech.js';
import { Conversacion } from './nucleo/servicios/Conversacion.js';
import { EnvioSolicitud } from './nucleo/servicios/EnvioSolicitud.js';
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

// En la versión compilada no se piden datos mientras el aviso no diga quién responde por ellos.
const conFormulario = AvisoPrivacidad.permiteFormulario(import.meta.env.DEV);
// Sin las variables, la página funciona igual y el formulario se muestra como no disponible.
let contacto = null;
try {
  const { url, clave, claveSitio } = configuracion.formulario;
  const cargador = new CargadorTurnstile(window);
  const verificador = new VerificadorTurnstile({ claveSitio, cargar: () => cargador.cargar() });
  const repositorio = new RepositorioSupabase({ url, clave, verificador, pedir: (...args) => window.fetch(...args) });
  contacto = { envio: new EnvioSolicitud(repositorio), verificador };
} catch (error) {
  if (!(error instanceof ErrorDeConfiguracion)) throw error;
  console.error(error.message);
}
if (AvisoPrivacidad.pendientes().length > 0) {
  console.warn(`Al aviso de privacidad le falta: ${AvisoPrivacidad.pendientes().join(', ')}.`);
}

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
        contacto={contacto}
        conFormulario={conFormulario}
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

// El texto aparece de inmediato. Las animaciones, cuando están la fuente y su librería,
// que se descarga aparte para que la página abra antes.
flushSync(() => pintar(null));
Promise.all([import('lottie-web/build/player/lottie_light'), fuenteLista]).then(
  ([{ default: lottie }]) => pintar(new ReproductorLottie({
    lottie,
    calma: window.matchMedia('(prefers-reduced-motion: reduce)'),
    crearObservador: (alCambiar) => new IntersectionObserver(alCambiar, { threshold: 0.25 }),
    crearObservadorDeCercania: (alCambiar) => new IntersectionObserver(alCambiar, { rootMargin: '600px' }),
  })),
  () => console.error('No se pudieron descargar las animaciones.'),
);

// El contenido no existe al cargar, así que los enlaces con # se atienden aquí.
if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
