# Flowtech.mx

Página web de Flowtech, agencia de agentes de IA para WhatsApp en México. Todo en español de México: textos, comentarios, nombres de clases y commits.

## Tecnología
- React con Vite para la web. Solo JavaScript, sin TypeScript.
- Supabase para guardar las solicitudes de contacto.
- lottie-web, versión ligera: `lottie-web/build/player/lottie_light`. No usa eval, y eso permite una política de contenido estricta.
- Vitest para las pruebas.
- Más adelante habrá una app en React Native. Por eso `src/nucleo` no puede usar React, `window`, `document` ni Vite.

## Archivos
- Todo el código va en `.js`, incluido el JSX. `vite.config.js` ya está configurado y probado para eso con Vite 8: no lo cambies sin avisar.
- `index.html` es el único HTML, porque Vite lo exige como entrada. Solo lleva metadatos, `<div id="raiz">` y el script. Ningún contenido.
- Un archivo por clase, con el mismo nombre que la clase.

```
src/
  principal.js             Arranque: crea los objetos y monta React
  nucleo/                  Clases puras, reutilizables en React Native
    modelos/               Solicitud, Servicio, Negocio, Mensaje
    servicios/             Conversacion, Tema, Recorrido
    contratos/             RepositorioSolicitudes, Almacen
  infraestructura/         Clases que hablan con el exterior
                           RepositorioSupabase, AlmacenNavegador, ReproductorLottie, Configuracion
  interfaz/                Componentes de React: solo pintan
    secciones/  componentes/  estilos/
  recursos/animaciones/    Los .json de Lottie
supabase/                  migrations/ y functions/
pruebas/
referencia/                Diseño aprobado en HTML. Solo se consulta, no se edita ni se importa
```

## Programación orientada a objetos
- Toda la lógica y el estado del negocio viven en clases dentro de `nucleo` e `infraestructura`.
- Campos privados con `#`. Se modifican solo por métodos.
- Una responsabilidad por clase. Si necesitas "y" para describirla, divídela.
- Las dependencias entran por el constructor. Ninguna clase crea a otra que hable con el exterior: eso solo pasa en `principal.js`.
- Herencia solo para contratos, por ejemplo `RepositorioSupabase extends RepositorioSolicitudes`. En lo demás, composición.
- Los componentes de React son funciones cortas sin reglas de negocio. Reciben objetos, llaman a sus métodos y pintan. Se enteran de los cambios con `suscribir()` y `useSyncExternalStore`.
- `instantanea()` devuelve la misma referencia mientras no haya cambios; si no, React entra en un ciclo infinito.
- JSDoc breve en cada clase y método público.

## Animaciones
| Archivo | Lugar |
|---|---|
| agente.json | Portada: celular con la conversación |
| robot.json | Portada: robot blanco flotando a la derecha, encima del celular |
| anuncio.json | Recorrido, pantalla 1 |
| chat.json + habla.json | Recorrido, pantalla 2: mensajes con el robot encima |
| cita.json | Recorrido, pantalla 3 |
| habla.json | Avatar del chat de prueba: se mueve solo mientras escribe |
| aviso.json | Monitoreo de precios |

- Un solo componente `Animacion` usa la clase `ReproductorLottie`. Pasa siempre `structuredClone(datos)`, porque lottie modifica lo que recibe.
- Se reproduce solo cuando está a la vista, se destruye al desmontar y respeta `prefers-reduced-motion`.
- No edites los `.json`.

## Seguridad
- En el navegador solo van `VITE_SUPABASE_URL` y la clave pública (publishable). La clave secreta nunca entra en `src/`, en variables `VITE_` ni en Git.
- `.env` está en `.gitignore`. `.env.example` lleva los nombres sin valores.
- RLS activado en todas las tablas. El rol anónimo no puede leer, insertar, editar ni borrar directamente.
- Las solicitudes entran solo por una Edge Function que valida otra vez en el servidor, verifica Turnstile, limita intentos y acepta solo los orígenes permitidos.
- Nunca `dangerouslySetInnerHTML`, `innerHTML` ni `eval`.
- Los errores al usuario son genéricos. Nunca registres datos personales en consola.
- Pide solo nombre, WhatsApp, tipo de negocio y mensaje, con aviso de privacidad aceptado.

## Forma de trabajar
- Una etapa a la vez, según `PROMPTS.md`. No adelantes la siguiente.
- Antes de escribir código, muestra en pocas líneas qué clases vas a crear y qué hace cada una.
- Al terminar: `npm run build` y `npm test` sin errores, y un resumen de qué revisar en pantalla.
- Pregunta antes de agregar una dependencia que no esté en este archivo.
- No inventes testimonios, cifras, clientes ni precios. Los del chat son de ejemplo y así se indica.
- Git: `add`, `commit` y `push` normales, un commit por etapa. Haz push solo cuando David lo pida.
