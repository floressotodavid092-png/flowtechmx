# Prompts por etapa

Manda uno, revisa el resultado, haz commit y sigue con el siguiente.

## Etapa 1. Base del proyecto
```
Lee AGENTS.md completo y revisa la carpeta referencia/. Haz solo la etapa 1.

Crea package.json con React, Vite 8, @vitejs/plugin-react, lottie-web y Vitest. Conserva el vite.config.js que ya existe. Crea index.html mínimo, src/principal.js y las carpetas de AGENTS.md. Pasa los colores y la tipografía de referencia/css/estilos.css a src/interfaz/estilos/.

Muestra una pantalla sencilla que diga Flowtech.mx con los colores correctos.
Listo cuando: npm run dev abre sin errores y npm run build termina bien.
```

## Etapa 2. Clases del núcleo
```
Haz solo la etapa 2: las clases de src/nucleo, sin interfaz.

- Tema: claro u oscuro, alternar(), recuerda la elección con un Almacen que recibe por constructor.
- Recorrido: tres pasos, siguiente(), irA(), saltar(), esUltimo().
- Negocio y Mensaje: datos del chat de prueba (dentista, veterinaria y gimnasio).
- Conversacion: elegirNegocio(), preguntar(), y sabe si está escribiendo. El tiempo de espera entra por constructor para poder probarlo.
- Servicio: nombre, descripción y lista de beneficios.
- Solicitud: nombre, WhatsApp, tipo de negocio y mensaje. Se valida sola y dice qué campo falló.

Las que cambian de estado tienen suscribir() e instantanea(). Toma los textos de referencia/. Escribe pruebas de cada clase.
Listo cuando: npm test pasa y nada en src/nucleo importa React ni usa window o document.
```

## Etapa 3. Animaciones
```
Haz solo la etapa 3: ReproductorLottie en infraestructura y el componente Animacion.

Sigue la sección Animaciones de AGENTS.md. Los .json ya están en src/recursos/animaciones. Haz una pantalla temporal que muestre las siete.
Listo cuando: las siete se mueven, se detienen al salir de la vista y no quedan instancias vivas al desmontar.
```

## Etapa 4. Página completa
```
Haz solo la etapa 4: todas las secciones, iguales a referencia/.

Orden: barra con botón de sol y luna, portada, recorrido de tres pantallas, chat de prueba, monitoreo, servicios, forma de trabajo, dudas y contacto. Un componente por sección. Usa las clases de la etapa 2, sin repetir su lógica en los componentes. Quita la pantalla temporal.
Listo cuando: se ve igual que referencia/index.html en 1280 y 390 px de ancho, en claro y en oscuro, y se puede usar todo con el teclado.
```

## Etapa 5. Supabase y formulario
```
Haz solo la etapa 5: guardar solicitudes de contacto.

1. Migración SQL: tabla solicitudes con límites de longitud, RLS activado y sin permisos para el rol anónimo.
2. Edge Function enviar-solicitud, que cumpla la sección Seguridad de AGENTS.md.
3. Clase RepositorioSupabase, que llama a esa función, y Configuracion, que falla con un mensaje claro si falta una variable.
4. Formulario en la sección de contacto con la clase Solicitud, aviso de privacidad y estados de enviando, enviado y error.

No ejecutes nada en mi proyecto real de Supabase: dame los pasos y los comandos para que yo los corra.
Listo cuando: las pruebas pasan con un repositorio falso y me explicas cómo probarlo de verdad.
```

## Etapa 6. Revisión de seguridad
```
Haz solo la etapa 6: revisa todo el proyecto contra la sección Seguridad de AGENTS.md.

Busca claves en el código, en dist/ y en el historial de Git. Confirma con una prueba que el rol anónimo no puede leer ni escribir la tabla. Corre npm audit. Prepara los encabezados del hosting: Content-Security-Policy, HSTS, X-Content-Type-Options, Referrer-Policy y frame-ancestors.
Primero dame la lista de hallazgos por gravedad. Corrige después de que yo la vea.
```

## Etapa 7. Publicar
```
Haz solo la etapa 7: deja la página lista para publicarse.

Agrega título, descripción, imagen para compartir y favicon. Revisa velocidad y accesibilidad. Dime qué datos míos faltan, como el número de WhatsApp y el aviso de privacidad. Dame los pasos para subirla y conectar el dominio. No publiques nada sin que yo lo confirme.
```

## Si algo sale mal
```
Esto falló: [pega el error o describe lo que ves]. Encuentra la causa antes de cambiar código, dímela en dos líneas y arregla solo eso.
```
