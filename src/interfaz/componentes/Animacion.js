import { useContext, useEffect, useRef } from 'react';
import { ContextoReproductor } from './ContextoReproductor.js';

/**
 * Pinta una animación Lottie.
 * `datos` es el JSON, o una función que lo descarga cuando la sección se acerca.
 * Si se da `etiqueta`, se anuncia como imagen; si no, es decorativa.
 * El tamaño de la caja lo da el CSS, así la página no brinca cuando llega la animación.
 */
export function Animacion({ datos, etiqueta, clase = '', activa = true, cuadroEnCalma }) {
  const reproductor = useContext(ContextoReproductor);
  const caja = useRef(null);
  const montada = useRef(null);
  const activaActual = useRef(activa);

  useEffect(() => {
    activaActual.current = activa;
    montada.current?.activar(activa);
  }, [activa]);

  useEffect(() => {
    if (!reproductor) return undefined; // Todavía no carga la fuente.
    let desmontada = false;
    let cancelar = () => {};
    const montar = (json) => {
      montada.current = reproductor.montar(caja.current, structuredClone(json), { activa: activaActual.current, cuadroEnCalma });
    };

    if (typeof datos === 'function') {
      cancelar = reproductor.alAcercarse(caja.current.closest('section') ?? caja.current, () => {
        datos().then(
          (modulo) => { if (!desmontada) montar(modulo.default); },
          () => console.error('No se pudo descargar una animación.'),
        );
      });
    } else {
      montar(datos);
    }

    return () => {
      desmontada = true;
      cancelar();
      montada.current?.destruir();
      montada.current = null;
    };
  }, [reproductor, datos, cuadroEnCalma]);

  const accesibilidad = etiqueta ? { role: 'img', 'aria-label': etiqueta } : { 'aria-hidden': true };
  return <div ref={caja} className={`animacion ${clase}`} {...accesibilidad} />;
}
