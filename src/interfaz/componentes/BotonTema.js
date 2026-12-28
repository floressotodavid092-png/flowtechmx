import { useSyncExternalStore } from 'react';
import { Tema } from '../../nucleo/servicios/Tema.js';

/** Botón de sol y luna. */
export function BotonTema({ tema }) {
  const oscuro = useSyncExternalStore(tema.suscribir, tema.instantanea) === Tema.OSCURO;
  return (
    <button className="boton-tema" type="button" aria-label="Cambiar entre modo claro y oscuro" onClick={() => tema.alternar()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {oscuro ? (
          <>
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        )}
      </svg>
    </button>
  );
}
