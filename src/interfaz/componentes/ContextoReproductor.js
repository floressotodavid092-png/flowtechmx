import { createContext } from 'react';

/** Lleva el ReproductorLottie, creado en principal.js, hasta cada Animacion. Es `null` mientras carga la fuente. */
export const ContextoReproductor = createContext(null);
