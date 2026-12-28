import { useContext, useEffect, useRef } from 'react';
import { ContextoReproductor } from './ContextoReproductor.js';

/**
 * Pinta una animación Lottie.
 * Si se da `etiqueta`, se anuncia como imagen; si no, es decorativa.
 */
export function Animacion({ datos, etiqueta, clase = '', activa = true, cuadroEnCalma }) {
  const reproductor = useContext(ContextoReproductor);
  const caja = useRef(null);
  const montada = useRef(null);

  useEffect(() => {
    if (!reproductor) return undefined; // Todavía no carga la fuente.
    montada.current = reproductor.montar(caja.current, structuredClone(datos), { activa: false, cuadroEnCalma });
    return () => {
      montada.current.destruir();
      montada.current = null;
    };
  }, [reproductor, datos, cuadroEnCalma]);

  useEffect(() => {
    montada.current?.activar(activa);
  }, [activa, reproductor, datos, cuadroEnCalma]);

  const accesibilidad = etiqueta ? { role: 'img', 'aria-label': etiqueta } : { 'aria-hidden': true };
  return <div ref={caja} className={`animacion ${clase}`} {...accesibilidad} />;
}
