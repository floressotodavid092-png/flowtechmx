# Flowtech.mx

Página web de Flowtech, agencia de agentes de IA para WhatsApp en México. Todo en español de México: textos, comentarios, nombres de clases y commits.

## Tecnología
- React con Vite para la web. Solo JavaScript, sin TypeScript.
- Supabase para guardar las solicitudes de contacto.
- lottie-web, versión ligera: `lottie-web/build/player/lottie_light`. No usa eval, y eso permite una política de contenido estricta.
- Vitest para las pruebas.
- `@fontsource-variable/rethink-sans`: la fuente se sirve desde el proyecto, sin Google Fonts.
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
    contratos/             RepositorioSolicitudes, Almacen, Notificador
    errores/               ErrorNoImplementado, ErrorDeEnvio, ErrorDeConfiguracion, ErrorDeNotificacion
  infraestructura/         Clases que hablan con el exterior
                           RepositorioSupabase, AlmacenNavegador, ReproductorLottie, Configuracion, VerificadorTurnstile
  interfaz/                Componentes de React: solo pintan
    secciones/  componentes/  estilos/
  recursos/animaciones/    Los .json de Lottie
supabase/                  migrations/ y functions/
pruebas/
referencia/                Diseño aprobado en HTML. Solo se consulta, no se edita ni se importa
```

## Programación orientada a objetos
- La lógica con estado o reglas del negocio vive en clases dentro de `nucleo` e `infraestructura`.
- Las dependencias entran por el constructor. Una clase puede crear sus propias partes internas. Lo que viene de fuera (navegador, red, librerías) siempre entra por el constructor.

### Principios
- **Abstracción:** cada clase muestra solo lo que quien la usa necesita y oculta cómo lo hace.
- **Encapsulamiento:** campos `#privados`. Se leen con getters y se modifican solo por métodos. Lo que sale de la clase (listas, instantáneas) va congelado o copiado.
- **Herencia:** solo para contratos, por ejemplo `RepositorioSupabase extends RepositorioSolicitudes`, y para clases de error que extienden `Error`.
- **Polimorfismo:** las hijas de un contrato se usan igual; quien las recibe no pregunta cuál es.
- **Relaciones:** composición si el objeto crea su parte y ella no vive sin él; agregación si la recibe y puede vivir aparte; asociación si solo la usa. En lo que no sea contrato o error, composición antes que herencia.
- **Contratos:** clases base que no se pueden crear directamente y cuyos métodos lanzan error si la hija no los implementa.
- **Miembros estáticos y constantes:** lo que es de la clase y no de cada objeto va como `static`, sin números ni textos sueltos repetidos.
- **Cohesión:** una responsabilidad por clase. Si necesitas "y" para describirla, divídela.
- **Bajo acoplamiento:** depende de contratos, no de implementaciones. `nucleo` no importa nada de `infraestructura` ni de `interfaz`.
- **Excepciones:** los fallos propios del proyecto usan clases de error propias (`class ErrorDeEnvio extends Error`); `TypeError` y `RangeError` bastan para argumentos mal usados. No atrapes un error sin saber cuál es, y nunca escondas uno de programación.
- **Liberación de recursos:** quien suscribe, programa un temporizador, observa o monta una animación debe poder cancelarlo o destruirlo, y hacerlo al desmontar.

### Cuándo no forzarla
- Las transformaciones puras de datos siguen siendo funciones.
- Los componentes de React siguen siendo funciones.
- No agregues herencia ni patrones solo para cumplir esta lista: tienen que mejorar el código.

### Componentes y documentación
- Los componentes de React son funciones cortas sin reglas de negocio. Reciben objetos, llaman a sus métodos y pintan. Se enteran de los cambios con `suscribir()` y `useSyncExternalStore`.
- `instantanea()` devuelve la misma referencia mientras no haya cambios; si no, React entra en un ciclo infinito.
- JSDoc breve en cada clase y método público.

## Base de datos
- La tabla padre nunca depende de una hija. La hija guarda la llave foránea del padre, con índice.
- Cada llave foránea declara qué pasa al borrar. Por defecto `ON DELETE RESTRICT`, para no borrar historial por accidente.
- Cada dato vive en una sola tabla.
- `solicitudes` es una tabla principal e `intentos_envio` es temporal: no se relacionan.
- Más adelante existirá `clientes` como padre de `solicitudes`, `cotizaciones` y `citas`. No la crees todavía.
- Todo cambio va en una migración nueva. Nunca se edita una ya aplicada.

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
