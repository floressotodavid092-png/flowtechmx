import { crearManejador } from './crearManejador.js';

Deno.serve(crearManejador(Deno.env.toObject(), fetch));
