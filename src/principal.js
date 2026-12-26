import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PantallaInicial } from './interfaz/componentes/PantallaInicial.js';
import './interfaz/estilos/colores.css';
import './interfaz/estilos/tipografia.css';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <PantallaInicial />
  </StrictMode>,
);
