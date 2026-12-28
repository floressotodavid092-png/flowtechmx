import { BotonTema } from '../componentes/BotonTema.js';

export function Barra({ tema }) {
  return (
    <header className="barra">
      <a className="logo" href="#inicio">
        <svg viewBox="0 0 34 34" aria-hidden="true">
          <path d="M17 2C8.7 2 2 8.2 2 15.8c0 4.3 2.2 8.2 5.6 10.7L6.5 32l6.3-2.9c1.3.3 2.8.5 4.2.5 8.3 0 15-6.2 15-13.8S25.3 2 17 2Z" fill="#2fcbe4" />
          <path d="M9.5 18.5c3-5 5-5 7.5-2.5s4.5 2.5 7.5-2.5" fill="none" stroke="#0b0d0e" strokeWidth="3" strokeLinecap="round" />
        </svg>
        Flowtech.mx
      </a>
      <nav aria-label="Principal">
        <a href="#como">Cómo funciona</a>
        <a href="#prueba">Pruébalo</a>
        <a href="#servicios">Servicios</a>
        <a href="#dudas">Dudas</a>
      </nav>
      <BotonTema tema={tema} />
    </header>
  );
}
