# Decisiones

Registro de lo que se eligió cuando algo era ambiguo. Las más recientes, abajo.

## Hito 0

| # | Decisión | Motivo |
|---|---|---|
| D1 | Carpeta del proyecto: `ViteExplorer/`, con repositorio git propio (rama `main`). | La carpeta personal del usuario ya es un repositorio; el proyecto necesita historial independiente. |
| D2 | Construcción hito a hito según `PROMPT.md` sección 10, con commit por hito aprobado. | Guía del proyecto. |
| D3 | La app se construye con Vite 8 (8.4.1 estable en npm el 5 dic 2026). | Última estable; Node 22.14 del equipo cumple el mínimo (20.19+ o 22.12+). |
| D4 | Animaciones con el paquete `motion` (import desde `motion/react`). | Es Framer Motion con su nombre actual; mismo autor y misma API. No es una sustitución del stack. |
| D5 | `HashRouter` en lugar de `BrowserRouter`. | GitHub Pages no reescribe rutas: con hash, recargar `#/leccion/7` funciona sin el truco del 404.html. |
| D6 | Instantáneas del proyecto definidas como "instantánea anterior + parche" (`SnapshotRef`). | Evita copiar el proyecto entero en 58 archivos y mantiene la coherencia entre lecciones. |
| D7 | Los validadores de retos `edit-file` son ids de un registro de funciones, no código en texto. | Nada de `eval`; el contrato del prompt usaba `validator: string`. |
| D8 | Las imágenes del proyecto virtual son metadatos (formato, bytes, alt), no binarios. | Basta para comparar pesos y formatos; la vista previa usa marcadores visuales. |
| D9 | Todo reto y verificación lleva exactamente 3 pistas y una explicación. | Principio "3 intentos con pistas progresivas" del prompt. |
| D10 | Se persisten en localStorage `progress` y `settings`; `project` y `terminal` se reconstruyen desde la lección. | Menos datos que migrar y una lección siempre se puede reiniciar. |
| D11 | Los paneles pasan a pestañas por debajo de 900 px de ancho. | Cuatro paneles no caben legibles en menos. |

## Hito 1

| # | Decisión | Motivo |
|---|---|---|
| D12 | TypeScript 6.0 en lugar del 7.0 que trae ahora la plantilla de create-vite. | typescript-eslint (ESLint es obligatorio en el stack) solo admite TypeScript < 6.1. |
| D13 | ESLint + Prettier en lugar de oxlint, que es el linter de la plantilla actual. | El stack del prompt exige ESLint y Prettier. |
| D14 | React Router 7.18 (no la 8). | React Router 8 exige Node 22.22+ y el equipo tiene Node 22.14. Se puede subir más adelante actualizando Node. |
| D15 | Orden de desbloqueo: lección siguiente en el orden numérico del curso; cuentan también las superadas "para repasar". | La opción más simple; el campo `unlocks` de cada lección lo podrá afinar desde el Hito 3. |
| D16 | Logro de fase: todas sus lecciones no opcionales superadas. | Las lecciones 17 (Sass) y 44 (rutas amigables) son opcionales en el currículo. |
| D17 | Sin bloqueos y modo presentador se guardan entre sesiones; el presentador implica Sin bloqueos. | PROMPT §2: "el modo presentador lo incluye". |
| D18 | Atajos del presentador: ←/→ pasos, RePág/AvPág lecciones, F pantalla completa. Se ignoran dentro de campos de texto y pestañas. | No chocan con la navegación por teclado de las pestañas ni con la escritura. |
| D19 | Hito 1 usa una lección ficticia (`src/lessons/demo/placeholder.ts`) para todas las rutas, con un botón "Marcar como superada (prueba)". | La guía pide una lección ficticia para probar layout y progreso. El botón desaparece cuando lleguen los retos reales. |
| D20 | Rutas: `#/`, `#/leccion/:id`, `#/fases`, `#/progreso`, `#/acerca`, `#/timeline` (vacía hasta el Hito 7). | Plan del Hito 0. |

## Hito 2

| # | Decisión | Motivo |
|---|---|---|
| D21 | Las salidas de la terminal se copiaron de una ejecución real (5 dic 2026: Node 22.14, npm 11.6.2, create-vite 9.4.0, Vite 8.4.1) y están en `src/content/realOutputs.ts`. La plantilla vanilla real está en `src/content/viteTemplate.ts`. | PROMPT §9: "si puedes ejecutar código, copia las salidas reales". |
| D22 | El build simulado reproduce la estructura real de `dist/` (nombre-hash.ext, `assets/`, `public/` copiado, imágenes < 4 KiB incrustadas, orden del informe, kB truncados a 2 decimales). El contenido del JS/CSS es una minificación simplificada y el hash no es el algoritmo de Vite. | Lo que se enseña (estructura, nombres, hash que cambia con el contenido) es fiel; el contenido exacto no aporta. |
| D23 | El peso gzip del informe se calcula con fflate y puede diferir unas centésimas del real. | Vite lo calcula con su propio compresor (Rust); no es reproducible al byte en el navegador. |
| D24 | El recuento "N modules transformed" suma los módulos alcanzables más el index.html procesado y el polyfill de modulepreload. | Coincide con el build real de la plantilla (9 módulos). |
| D25 | La terminal se queda en la raíz del proyecto (`cd carpeta` dentro del proyecto no cambia de directorio) y `npm create vite` sin `--template` simula las preguntas eligiendo Vanilla y JavaScript. | Simplicidad: el curso no necesita navegar por subcarpetas desde la terminal. |
| D26 | Con un servidor en marcha la terminal queda ocupada hasta escribir `q` o pulsar Ctrl+C. | Es lo que pasa en la realidad y evita la confusión de "¿por qué no se ejecuta mi build?". |
| D27 | La vista previa ejecuta el HTML, el CSS y también el JS del proyecto en un iframe con `sandbox="allow-scripts allow-forms"` (sin `allow-same-origin`): cada módulo se convierte en una URL `data:`. Las imágenes son marcadores con su nombre y peso. | La plantilla de Vite genera la página con JavaScript; sin ejecutarlo la vista previa saldría en blanco. El sandbox aísla el código del alumno de la aplicación. |
| D28 | HMR simulado: con `npm run dev` en marcha, un cambio de CSS se aplica sin recargar el iframe; un cambio de JS sin `import.meta.hot.accept` o de `index.html` recarga la página entera. | Es el comportamiento real de Vite en un proyecto sin framework y es la base de la demo estrella de la lección 6. |
| D29 | En modo preview la vista previa usa `dist/index.html` y el CSS de `dist/`, pero ejecuta los módulos JS de origen. | El JS de `dist/` es una simulación sin imports y no se puede ejecutar. |
| D30 | Validadores de `edit-file` con formato `nombre:argumento`, encadenables con ` && ` (`exists`, `not-empty`, `changed`, `contains`, `not-contains`, `matches`). | Cubren los retos previstos sin ejecutar código escrito en las lecciones. |
| D31 | El mensaje de error de un reto de terminal dice cuántos comandos faltan, no cuáles. | Las pistas progresivas son las que van revelando la respuesta. |
| D32 | Hasta el Hito 3, todas las lecciones muestran la "lección de ejemplo del motor" (`src/lessons/demo/example.ts`). Sustituye a la lección ficticia del Hito 1 y su botón de prueba. | La guía pide probar el motor con una lección de ejemplo, sin escribir lecciones reales. |
| D33 | La ruta de lección se carga bajo demanda (`lazy`), separando el motor del resto de la app. | El paquete único superaba los 500 kB; la división por fase llegará con las lecciones. |

## Hito 3 · Lección 1

| # | Decisión | Motivo |
|---|---|---|
| D34 | La lección 1 no cambia archivos del proyecto (startState y endState vacíos). Su cambio observable está en las visuales y el simulador. El proyecto vivo nace en la lección 3 con `npm create vite@latest`. | En las lecciones 1 y 2 todavía no hay proyecto; inventar archivos antes de crearlo confundiría el itinerario. Confirmado por Lourdes. |
| D35 | Reto de la lección 1 de tipo "ordenar": la secuencia de peticiones del navegador con el servidor de Vite. | Comprueba la idea clave (módulos bajo demanda) y puede fallar: el orden inicial está barajado. |
| D36 | Catálogo de visuales en `src/components/visuals` (ids en `catalog.ts`). La lección solo nombra el id; el test de lecciones comprueba que existe. | Mantiene la regla "las lecciones son datos". |
| D37 | Las visuales comparativas de la lección 1 son modelos ilustrativos y lo dicen en pantalla ("no son tiempos medidos", "modelo simplificado"). | No inventar tiempos de arranque de Vite (PROMPT §9). |
| D38 | El test común de lecciones exige además: ≤ 60 palabras por paso, al menos una visual, ids de visual existentes, orden inicial distinto de la solución en retos de ordenar y respuestas correctas en posiciones variadas. | Convierte en tests la definición de éxito y la teoría mínima. |

## Hito 3 · Lecciones 2 a 8

| # | Decisión | Motivo |
|---|---|---|
| D39 | El panel Proyecto permite crear archivos y carpetas, mover o renombrar y borrar (formulario en línea, sin `prompt()`). No se pueden tocar `node_modules/` ni `dist/`. | El reto de la lección 4 es "colocar cada archivo en su carpeta"; sin estas operaciones no se podría hacer. «Reiniciar lección» deshace todo. |
| D40 | La lección 4 empieza con el contenido de la demo de la plantilla ya sustituido por una página mínima en español; el alumno borra los restos, mueve los archivos y arregla las rutas. | Reescribir a mano el contenido de la demo no enseña Vite y alargaría el reto. La demostración compara el main.js de la plantilla con el del curso. Confirmado por Lourdes. |
| D41 | Nuevos validadores de estructura: `file-exists`, `file-missing`, `dir-exists`, `no-broken-refs` y `reachable`. | Comprueban el resultado (estructura y rutas que funcionan), no los pasos exactos del alumno. |
| D42 | `SnapshotRef` admite `run`: acciones que se ejecutan tras el parche (por ejemplo `npm run build`). | El final de las lecciones 7 y 8 incluye `dist/`; así se genera con el build simulado en vez de copiarlo a mano. |
| D43 | En los retos de terminal cada comando esperado puede tener alternativas (`npm install` o `npm i`, crear con o sin `--template`). | No penalizar formas correctas de hacer lo mismo. |
| D44 | El proyecto del curso se llama `mi-web` (título "Mi web"); acento #5b3cc4, que el alumno cambia en la lección 6. El logo (`src/assets/images/logo.png`, 6214 bytes) supera 4 KiB a propósito para que el build le ponga hash. | Coherencia entre lecciones y un resultado del build que se puede explicar. |
| D45 | La lección 5 parte de una ruta rota (`image` en vez de `images`) que el alumno lee en el aviso 404 y corrige. | El currículo pide "romper una ruta y leer el error"; partir del error garantiza que todos lo vean. |
| D46 | La lección 8 empieza con un pie de página añadido después del último build, para que dev y preview muestren cosas distintas. | Hace visible que preview sirve `dist/` y que hace falta volver a hacer build. |
| D47 | La pestaña Network simulada (lección 6) incluye `@vite/client` y marca el CSS como script, como en un proyecto real; los tamaños son los de los archivos de origen y la visual lo dice. | Veracidad sin inventar tamaños transferidos. |
| D48 | Requisito de Node del comprobador de la lección 2: 20.19+ o 22.12+ (y cualquier versión posterior a la 22), según la documentación de Vite 8 consultada el 5 dic 2026. | Dato sensible a la versión; está en un solo sitio (`components/visuals/models.ts`). |
| D49 | Cada lección guarda en localStorage lo que lleva hecho el alumno (proyecto, terminal, paso, reto y verificación), sin necesidad de nombre. Al volver sigue donde lo dejó; un aviso ofrece «Empezar la lección desde cero». Los servidores (dev/preview) no siguen en marcha al volver. «Borrar el progreso» también borra estos borradores. | Lo pidió Lourdes al probar: si pasabas por error a la lección siguiente y volvías, había que repetirlo todo. |

## Hito 4 · Fase 4 (lecciones 9 a 11)

| # | Decisión | Motivo |
|---|---|---|
| D50 | El Hito 4 se entrega por fases (4, 5, 6, 7 y 8), con revisión de Lourdes tras cada una. | Son 19 lecciones; revisarlas de golpe es difícil. |
| D51 | Git simulado en `src/engine/terminal/git.ts` con salidas copiadas de git 2.38 real (5 dic 2026): init (con el aviso de la rama master), status, add, commit -m, log --oneline, branch, switch/checkout, merge (solo fusión rápida), remote add y push. Nada sale a internet. | La fase 4 enseña el flujo básico; la fusión con conflictos queda fuera del currículo. |
| D52 | El estado del repositorio vive en el propio proyecto, en `.git/state.json`, oculto en el árbol, en `ls` y en «Ver cambios». | Así viaja con las instantáneas de cada lección y se puede reiniciar como el resto. |
| D53 | `git init` usa la rama master con su aviso real y la lección 10 la renombra con `git branch -M main`, como propone GitHub. | Es lo que verá el alumno en un equipo sin configurar. |
| D54 | En retos de terminal, un esperado que empieza por `re:` es una expresión regular. Se usa para aceptar cualquier mensaje de commit (lección 9) o cualquiera que siga Conventional Commits (lección 11). | El mensaje lo elige el alumno. |
| D55 | Repositorio de ejemplo: `https://github.com/alumno/mi-web.git`. La lección 11 parte de la rama feature/menu con un menú ya escrito en index.html, sin guardar. | Coherente con la lección 10 y deja un cambio real que guardar con un commit convencional. |


## Hito 4 · Fase 5 (lecciones 12 a 14)

| # | Decisión | Motivo |
|---|---|---|
| D56 | Datos de GitHub Pages tomados de vite.dev/guide/static-deploy (Vite 8.4.1, consultado el 5 dic 2026): `base: '/<REPO>/'` para `https://<USUARIO>.github.io/<REPO>/`, `'/'` para la raíz o un dominio propio, y Settings → Pages → Source: «GitHub Actions». | Dato sensible a la versión; está en `lessons/shared/projects.ts` y en las lecciones 13 y 14. |
| D57 | El `deploy.yml` de la lección 14 es el workflow de la documentación de Vite, pero con la etiqueta de versión de cada acción (`@v7`, `@v6`, `@v5`) en lugar del commit fijo que trae la documentación. | Más fácil de leer para un principiante; las versiones son las que indican los comentarios de la documentación. |
| D58 | La vista previa de producción y `vite preview` respetan `base`: sirven dist/ bajo `/<base>/`. La visual de la lección 13 simula las peticiones a `alumno.github.io` con el dist/ real del alumno (404 sin base, 200 con ella). Usuario de ejemplo: `alumno`. | El alumno ve el fallo y el arreglo con su propio proyecto. |
| D59 | Al terminar un reto de ordenar o predecir que tiene acciones en su solución, se aplican al proyecto (la lección 14 crea así `.github/workflows/deploy.yml`). | El proyecto avanza aunque el reto no sea de editar archivos. |
| D60 | Cada borrador de lección guarda una huella del contenido de la lección. Si la lección cambia (por ejemplo, tras publicar una versión nueva del curso), el borrador se descarta y la lección empieza de cero. | Un borrador antiguo podía dejar el proyecto en un estado que ya no encaja con la lección. |


## Hito 4 · Fase 6 (lecciones 15 a 19)

| # | Decisión | Motivo |
|---|---|---|
| D61 | Datos de CSS de Vite 8.4.1 comprobados el 5 dic 2026 en la documentación y con builds reales: Vite aplica `postcss.config.*` solo, no trae Autoprefixer, `build.cssMinify` es `'lightningcss'` y `build.cssTarget` por defecto es chrome111, edge111, firefox114, safari16.4 e ios16.4. | Dato sensible a la versión; está en `src/engine/css/prefixData.ts` y en las lecciones 15 a 19. |
| D62 | En Vite 8, Browserslist solo guía a Autoprefixer (en dev y como entrada del build). Los prefijos finales de dist/ los decide Lightning CSS según `build.cssTarget`, que ignora Browserslist. Las lecciones 15, 16 y 18 lo explican así y el sandbox muestra las dos salidas. | Es el comportamiento real y evita enseñar algo que el alumno no verá en su build. |
| D63 | La minificación simulada reproduce byte a byte la de Lightning CSS en el CSS del curso y en las pruebas capturadas (colores, `#0000`, `.5`, prefijos, anidamiento, `@supports`, respaldos que sobran). Trabaja con un conjunto cerrado de propiedades con prefijo y aproxima el orden de declaraciones por grupos; las que usan `var()` se quedan en su sitio. | Fiel donde el curso lo usa; el resto se marca como simulado. |
| D64 | Autoprefixer simulado con los datos de Autoprefixer 10.7.1, Browserslist 4.29.6 y caniuse-lite 1.0.30001830, para seis consultas cerradas. Una consulta combinada da la unión de prefijos. El soporte por navegador de la lección 19 sale de la misma versión de caniuse-lite. | Salidas reales capturadas, no inventadas. |
| D65 | La lección 17 (Sass) es opcional: la lección 18 parte del final de la 16. Sass simulado: variables, anidamiento, mixins y `rgba(#hex, a)`, con los errores reales de variable y de paquete ausente. | Sass no es necesario para seguir el curso. |
| D66 | `npm install <paquete>` simulado para autoprefixer, sass-embedded y postcss con los números reales de npm; instalar dos veces da «up to date». Un `npm install` sin argumentos sigue contando como instalación limpia. Otro paquete muestra la lista de disponibles. | La terminal no puede instalar cualquier paquete; mejor decirlo claro. |
| D67 | El CSS de dist/ termina en salto de línea, como en Vite real. | Los tamaños y hashes coinciden con el build real. |
| D68 | Las ligaduras tipográficas se desactivan en código, editores y terminal. | Algunas fuentes dibujaban `>=` como `≥` y confundía al leer consultas como `safari >= 15`. |
| D69 | Las capturas para comprobar salidas se hicieron en una carpeta temporal fuera del proyecto. | No ensucian el repositorio. |


## Hito 4 · Fase 7 (lecciones 20 a 23)

| # | Decisión | Motivo |
|---|---|---|
| D70 | Datos de JavaScript de Vite 8.4.1 comprobados el 6 dic 2026 (vite.dev/config/build-options, guía de migración y builds reales): Rolldown empaqueta, `build.minify` vale `'oxc'`, `import.meta.env` tiene BASE_URL, DEV, MODE, PROD y SSR, y en dev Vite añade `import.meta.env = {…};` al principio de cada módulo que lo usa. | Dato sensible a la versión; está en `src/engine/js/bundle.ts` y en las lecciones 20 a 23. |
| D71 | El JS de dist/ sale de builds reales capturados (`src/content/jsBuilds.ts`) cuando el código del proyecto coincide, comparando una huella sin comentarios, espacios, punto y coma ni tipo de comillas, y con los nombres importados en orden. Si no coincide, el build genera una aproximación y las visuales lo avisan. | Un minificador real de JS no cabe en el simulador; así lo que ve el alumno en los estados del curso es exacto y lo demás se declara aproximado. |
| D72 | Cada `import()` crea un fragmento con el nombre del módulo (`contacto-….js`). Los fragmentos de JS se listan de menor a mayor, el build suma un módulo por el ayudante de precarga y las imágenes que solo enlaza index.html no cuentan como módulos. | Es lo que hace Vite 8.4.1: así coinciden la cuenta de módulos y el orden del informe con los reales. |
| D73 | La lección 23 muestra que `import()` añade 1,6 kB de ayudante a index-….js: con un formulario pequeño no compensa. | Es el dato real del build y enseña cuándo conviene dividir. |
| D74 | El código del proyecto en la fase 7 vive en `src/content/courseJs.ts`, sin dependencias, para que lo usen las lecciones y las capturas. | Evita importaciones circulares entre lecciones y motor. |
| D75 | En la vista previa, los enlaces a `#ancla` desplazan la página en lugar de navegar. | En un iframe con srcdoc, el enlace navegaba a la URL de la aplicación y dejaba la vista previa en blanco. |


## Hito 4 · Fase 8 (lecciones 24 a 27)

| # | Decisión | Motivo |
|---|---|---|
| D76 | Datos de imágenes comprobados el 6 dic 2026 con builds reales de Vite 8.4.1, vite-imagetools 12.0.2 y vite-plugin-image-optimizer 2.0.3 (sharp 0.35.6, svgo 4.1.0): tamaños de dist/, cuenta de módulos, registro del plugin y errores si falta un paquete. Los pesos de cada formato y calidad salen de sharp sobre los mismos archivos. | Dato sensible a la versión; está en `src/content/imageData.ts`, `src/content/imageJsBuilds.ts` y `src/engine/images`. |
| D77 | La foto del curso es una ilustración propia (atardecer sobre colinas) generada con sharp, con ruido fino para que se comporte como una foto al comprimir. | Sin derechos de terceros y con pesos realistas. |
| D78 | Solo hay pesos medidos para las imágenes del curso. Con otras imágenes, o con calidades no medidas, el simulador estima (interpola entre calidades medidas) y lo marca como aproximado. | No se inventan cifras como si fueran reales. |
| D79 | La vista previa usa versiones reales del logo y de la foto (6 y 7 kB) incrustadas como data:. Los recortes del comparador de formatos están en `public/curso/`. | El iframe de la vista previa tiene origen opaco y el navegador no le deja cargar archivos de localhost; las visuales sí pueden usar archivos. |
| D80 | Si vite.config.js importa un paquete que no está en node_modules, el build se detiene con el error real de Vite («failed to load config…»), con las rutas acortadas. Si el optimizador no encuentra sharp o svgo, el build termina y el plugin avisa del error, como en Vite real. | Son los dos errores típicos de la fase. |
| D81 | Un import con consulta (`?format=webp`) cuenta como un módulo más; una imagen usada solo con `new URL()` no cuenta. Sin vite-imagetools, la consulta devuelve el archivo original. | Así coinciden la cuenta de módulos y el resultado con los builds reales. |


## Hito 5 · Fase 12 (lecciones 40 a 45)

| # | Decisión | Motivo |
|---|---|---|
| D82 | Los includes se enseñan con vite-plugin-html-inject 1.2.0 (`<load src="…" />`, argumentos `{=$nombre}`), no con un plugin de Handlebars. | No tiene dependencias, la sintaxis es HTML y basta para cabecera, pie y componentes sencillos. |
| D83 | La lección 40 parte del final de la 27. Cuando lleguen las fases 9 a 11 (Hito 6) se revisará si el inicio debe cambiar. | Las fases 9 a 11 aún no existen y la fase 12 no depende de ellas. |
| D84 | Varias páginas con la opción `input` de nivel superior en vite.config. La simulación reproduce los nombres reales: con un array, cada entrada toma el nombre del archivo (dos `index` si hay carpetas); con un objeto, la clave. Lo común a varias páginas va a un fragmento con el nombre del primer módulo compartido. | Comprobado con builds reales de Vite 8.4.1 el 6 dic 2026 (`src/lessons/phase-12.real.json`). |
| D85 | La vista previa navega entre páginas del proyecto. Como el servidor de Vite (dev y preview), una ruta que no existe recibe index.html, y se avisa de que GitHub Pages daría 404. | Es el comportamiento real y el error más habitual al pasar a varias páginas. |
| D86 | En GitHub Pages solo está documentado que sirve archivos y un 404.html propio. Que `/x` redirija a `/x/` y que `/x` sirva x.html se presentan como comportamiento habitual no documentado. | No afirmar como oficial lo que no lo es. |
| D87 | El gzip del JS simulado puede diferir en ±0,02 kB del real (otra implementación de deflate). Los tests comparan todo lo demás byte a byte. | La diferencia no cambia nada de lo que se enseña. |
| D88 | Nuevo validador `file-not-matches:ruta::regex`. | Comprobar que ya no queda la cabecera copiada en una página. |

## Hito 5 · Fase 15 (lecciones 55 a 58)

| # | Decisión | Motivo |
|---|---|---|
| D89 | La lección 55 parte del final de la 45. Contacto se convierte en página: main.js pierde el `import()` de la lección 23 y `pagina-contacto.js` importa contacto.js de forma estática. | Una landing multipágina necesita una dirección por sección; así se reutiliza lo de las fases 7 y 12. |
| D90 | El repositorio simulado se quedó en la lección 11. La lección 57 lo muestra tal cual: lo publicado es aquel commit (sin workflow) y el alumno sube todo el trabajo con un commit. | Es el estado real del proyecto simulado; inventar commits intermedios confundiría. |
| D91 | La lista de comprobación profesional se calcula con el proyecto (`src/engine/checklist`) y el reto de la 58 usa el validador `checklist`. | El alumno ve cada punto ponerse en verde con su propio trabajo. |
| D92 | La 404 va en `public/404.html`, con la base escrita a mano en el enlace. | GitHub Pages usa el 404.html de la raíz del sitio; lo de public/ no pasa por Vite. Comprobado en el build real: se copia a dist/ y el informe no lo lista. |
| D93 | La visual del build compara style.css con el CSS minificado, no el total de HTML y JS. | El HTML de dist/ lleva los includes ya sustituidos y el JS el polyfill de modulepreload: el total puede pesar más que el código escrito, y no sería una comparación justa. |

## Hito 6 · Fase 9 (lecciones 28 a 32)

| # | Decisión | Motivo |
|---|---|---|
| D94 | Las fases avanzadas parten del final de la lección del curso principal que les corresponde (9 a 11 de la 27; 13 y 14 de la 45) y no cambian la cadena principal (27→40 y 45→55). | Quien solo sigue el itinerario básico no se encuentra con cambios que no ha hecho. |
| D95 | vite.config.js se lee sin ejecutarlo y solo se entiende un conjunto cerrado de opciones; con una función, solo ternarios con `command` o `mode`. | Ejecutar código del alumno no es seguro ni determinista; estas son las opciones que enseña el curso. |
| D96 | build.outDir y build.minify no se simulan. La terminal lo avisa y el sandbox de la lección 28 enseña las salidas reales; la combinación de las dos se deduce de los dos builds reales y se marca así. | Simularlas bien exigiría otro minificador y otra carpeta de salida en todo el motor, para dos opciones que se enseñan pero no se usan después. |
| D97 | Para comparar con las capturas, un import con alias cuenta como su ruta relativa, y las capturas guardan el modo y las variables VITE_ con que se hicieron. | Comprobado con Vite 8.4.1: el build con @ es idéntico al de rutas relativas; MODE y VITE_ quedan escritos en el JS. |
| D98 | Vitest se simula para un conjunto cerrado: expect(función(literales)).toBe/toEqual/toMatch/toContain sobre las funciones de utilidades.js tal como las escribe el curso. Lo demás se explica en lugar de ejecutarse. Los tiempos son los de la captura. | No se ejecuta código del alumno (D95); el fallo del espacio duro es el momento didáctico de la lección. |
| D99 | En la terminal, el bloque «Failed Tests» de Vitest va antes del resumen. | Así lo muestra Vitest en una terminal: el bloque sale por stderr y el resumen al final. |
| D100 | El proxy se enseña con una visual de los tres casos reales (sin proxy, sin API y con API), sin simular peticiones desde la vista previa. | El proyecto del curso no tiene API; inventarla añadiría un servidor ficticio solo para una lección. |
| D101 | Al guardar vite.config.js con dev en marcha, la terminal muestra el reinicio real y aplica el puerto y la base nuevos. | Es lo que hace Vite 8.4.1 (capturado) y evita confusión en el reto del puerto. |
| D102 | `npm install -D vitest` añade 19 paquetes (real); los totales de audited y funding se calculan con la tabla de paquetes, como en las fases anteriores. | La captura se hizo en una carpeta con otros paquetes, así que sus totales no son los del proyecto del curso. |


## Hito 6 · Fase 10 (lecciones 33 a 36)

| # | Decisión | Motivo |
|---|---|---|
| D103 | La fase 10 sigue la cadena de la fase 9: la 33 parte del final de la 32. | El proyecto avanzado ya tiene la configuración en forma de función, el alias y Vitest; los plugins se añaden a ese vite.config.js. |
| D104 | Los plugins escritos en vite.config.js se leen sin ejecutarlos: un objeto con `name` en la lista plugins y, en cada hook (config, configResolved, configureServer, buildStart, buildEnd, generateBundle, writeBundle, closeBundle), los `console.log` con texto fijo. La terminal los escribe en el momento real. | Mismo criterio que D95. El orden y los mensajes están capturados con Vite 8.4.1, también el reinicio (closeBundle del plugin anterior dos veces). |
| D105 | La tubería de hooks se enseña con el orden real capturado, no con el de la documentación. Los hooks de cada plugin del curso son los de sus objetos reales; los de rollup-plugin-visualizer no se capturaron y no se muestran. | No se inventa nada; el orden real tiene detalles útiles (buildStart también en dev, load que imagetools no deja pasar). |
| D106 | @vitejs/plugin-legacy se enseña con un build real y no se instala en el proyecto. | Con el browserslist del curso (defaults, safari >= 15) no hace falta; simularlo exigiría un segundo build entero en el motor. |
| D107 | rollup-plugin-visualizer se instala de verdad en el proyecto (27 paquetes, real). El build simulado escribe stats.html en la raíz con un contenido reducido que lo dice; el mapa real se ve en la visual. | El informe real es una página de 184 kB generada por el plugin. El informe de la terminal no cambia, como en Vite 8.4.1. |
| D108 | El mapa del bundle usa los datos raw-data reales de tres builds: el proyecto, con lodash y con lodash-es. El ejemplo de lodash no se aplica al proyecto: el reto de la 36 es de predecir. | El PROMPT pide «datos de ejemplo»; con builds reales, la diferencia (3,34 kB, 74,13 kB y 5,65 kB) es la verdadera. |
| D109 | La lección de ejemplo de la prueba de App pasa a la 37 (todavía sin contenido). | La 33 ya tiene reto propio. |

## Hito 6 · Fase 11 (lecciones 37 a 39)

| # | Decisión | Motivo |
|---|---|---|
| D110 | La 37 parte del final de la 36 y reparte main.js en `src/js/secciones/` (portada.js, pie.js y contacto.js movido). El build de ese estado está capturado con Vite 8.4.1 (12 módulos, 3,38 kB). | Es la reorganización natural del proyecto avanzado; con la captura, el JS de dist/ es el real. |
| D111 | La 38 empieza con un cambio «de un compañero» (PieDePagina.js) que el alumno renombra; al terminar, el proyecto vuelve a ser idéntico al final de la 37. | El reto practica la convención con un caso concreto sin alterar la cadena de estados. |
| D112 | La simulación distingue mayúsculas en los nombres de archivo, como Linux y GitHub Actions. La lección lo dice y enseña que en Windows el build real es idéntico (capturado). El error exacto de Linux no se cita porque no se ha podido ejecutar. | Es el comportamiento que importa al publicar; no se inventa una salida que no se ha visto. |
| D113 | Las visuales de la fase (mapa de la arquitectura, revisión de nombres y responsabilidades) se calculan con el proyecto del alumno, leyendo el código, y lo dicen. | Cambian en cuanto el alumno reorganiza o renombra, que es lo que se enseña. |
| D114 | La 39 añade README.md (no forma parte del build). | Documentar es la parte de mantenimiento que el alumno puede practicar en el proyecto. |
| D115 | La lección de ejemplo de la prueba de App pasa a la 46 (fase 13, todavía sin contenido). | La 37 ya tiene reto propio. |

## Hito 6 · Fase 13 (lecciones 46 a 50)

| # | Decisión | Motivo |
|---|---|---|
| D116 | La fase 13 sigue la cadena avanzada: la 46 parte del final de la 45 (fase 12). | Es el proyecto más completo; la calidad se añade sobre él. |
| D117 | ESLint se simula con un conjunto cerrado de reglas: no-unused-vars y no-undef (solo para nombres globales del navegador o de Node cuando faltan sus globals). La salida es la del formato stylish real y dist/ se da por limpio. | Son las reglas que enseña la lección y que se han capturado con ESLint 10.16.0; no se ejecuta código del alumno (D95). |
| D118 | Prettier usa una base de salidas reales generada con Prettier 3.10.2 para cada estado del curso. Si el contenido no está en la base, se aplica un formato aproximado y la terminal lo dice («(Simulación) … aproximado»). | Reproducir Prettier entero no es viable; así el curso es exacto en su recorrido y honesto fuera de él. |
| D119 | Los milisegundos de prettier --write son simulados; las rutas se muestran como ~/mi-web y la ruta del log de npm se acorta con «…». | Los tiempos y rutas reales dependen del ordenador de la captura. |
| D120 | Un comando desconocido en un hook termina con código 127 y «command not found»; una orden npm sin script da el error real «Missing script». | Es lo que hace sh en el hook de Husky y npm 11 (capturado). |
| D121 | lint-staged muestra las tareas de Prettier antes que las de ESLint y el aviso EBADENGINE real al instalarlo. | Es el orden y la salida de las capturas con lint-staged 17.7.0 y Node 22.14.0. |
| D122 | La lección 50 simula el workflow sobre el commit publicado con git push: los pasos van en orden y el primer fallo deja el resto como omitidos. No es una ejecución real de GitHub Actions y la visual lo dice. | El git del curso es simulado y no hay un GitHub real; se enseña la lógica del workflow. |
| D123 | El reparto de paquetes de eslint, @eslint/js y globals en npm install es aproximado; el total de la instalación es el real (77 paquetes). | npm instala los tres juntos y la captura solo da el total. |
| D124 | La lección de ejemplo de la prueba de App pasa a la 51 (fase 14, todavía sin contenido). | La 46 ya tiene reto propio. |

## Hito 6 · Fase 14 (lecciones 51 a 54)

| # | Decisión | Motivo |
|---|---|---|
| D125 | La compresión usa una base de tamaños reales calculados con zlib de Node (gzip nivel 9 y brotli calidad 11, los valores por defecto de vite-plugin-compression2 2.5.4). Fuera de la base se calcula gzip en el navegador y brotli se estima, y la terminal lo dice. | Los tamaños del curso son exactos en su recorrido; los .br de HTML con hash pueden variar unos bytes porque el hash cambia lo que se comprime. |
| D126 | El informe del build ordena los HTML junto a los assets por tamaño, y el nombre de cada JS depende del CSS asociado. | Es lo que hacen los builds reales de Vite 8 (capturados); cambiar style.css renombra index, utilidades y servicios. |
| D127 | Los JS de los estados de las fases 13 y 14 son builds reales capturados. | Desde la lección 46 eran aproximados. |
| D128 | Las lecciones 46 a 50 pasan a la ruta avanzada y la prueba de App usa la lección 3. | Coincide con el índice del curso; ya no quedan lecciones sin contenido. |
| D129 | Lighthouse se ejecutó de verdad sobre localhost en seis estados del proyecto. La visual muestra la ejecución que corresponde a las comprobaciones del alumno; con otra combinación da una estimación y lo dice. | No se puede ejecutar Lighthouse dentro del curso. |
| D130 | La meta description de la lección 53 se acortó tras medir para que cumpla el printWidth de Prettier. | La auditoría solo comprueba que exista y no esté vacía. |
| D131 | El modelo de caché sigue las cabeceras reales de GitHub Pages (max-age=600, ETag y 304, solo gzip). La visita tras un deploy compara dos builds simulados. | Son las cabeceras capturadas con curl; vite preview no comprime ni cachea igual. |
| D132 | La animación de CLS de la lección 54 es ilustrativa. Los valores medidos son los de Lighthouse (CLS 0 y, en otra ejecución, 0,066). | El salto real en localhost depende del momento en que llega la imagen. |
| D133 | El vfs admite archivos binarios (kind 'binary') para los .gz y .br; el editor y cat muestran una descripción. | Los comprimidos no son texto. |
| D134 | Los totales audited y funding de npm install se calculan (precedente D102). | La captura da la salida de un proyecto concreto. |

## Hito 7 · Parte 1 (timeline y carga por fase)

| # | Decisión | Motivo |
|---|---|---|
| D135 | El Hito 7 se entrega en cuatro partes con revisión: timeline y carga por fase; accesibilidad; rendimiento y pruebas; despliegue. | Es el mismo ritmo que los hitos 4 a 6. |
| D136 | Cada fase es un fragmento (`phase-XX/index.ts` cargado con `import.meta.glob`). La ruta de la lección lo descarga en un loader antes de mostrarla, junto con las fases a las que apuntan sus instantáneas. | Las instantáneas encadenan lecciones: abrir la 58 necesita las anteriores. Aun así, las páginas de inicio, fases y progreso ya no cargan ninguna lección. |
| D137 | `src/lessons/index.ts` sigue cargando todo de golpe, pero solo lo usan los tests. | Los tests recorren todas las lecciones de forma síncrona. |
| D138 | Los minutos estimados se copian en el índice del curso y un test vigila que coincidan con las notas de presentador. | La página de Fases los suma sin descargar las lecciones. |
| D139 | La timeline usa 13 paradas (lecciones 3, 4, 8, 14, 19, 23, 27, 45 y 58 del núcleo; 32, 39, 50 y 54 avanzadas). Cada parada avanzada se compara con la parada de la que sale. | PROMPT.md pone de ejemplo 1, 4, 14, 27 y 58; la 1 y la 2 no tienen proyecto, así que se empieza en la 3, y se añaden paradas para que cada fase importante tenga la suya. |
| D140 | La timeline oculta node_modules/, dist/, .git/ y .husky/_/, y su vista previa es la de npm run dev. | Es lo que genera una herramienta, no el código del alumno. |

## Hito 7 · Parte 2 (accesibilidad, teclado, móvil y nombre)

| # | Decisión | Motivo |
|---|---|---|
| D141 | El color de acento del tema claro pasa a #b93a14 y el de resaltado a #875c00. | Con #d9481f el texto blanco sobre el botón daba 4,28:1 y el acento sobre fondo gris 3,7:1; el mínimo AA es 4,5:1. |
| D142 | Las secciones de la lección (Observa, Reto, Verificación, Notas) son h2 y los títulos dentro de las visuales son párrafos en negrita. | El orden de títulos no puede saltar de h1 a h3 o h4. |
| D143 | Todos los bloques pre de código llevan tabIndex=0. | Si se desplazan, hay que poder hacerlo con el teclado. |
| D144 | Se aceptan los avisos de contraste que axe da a mitad de una animación de entrada (filas de Network, árbol de la plantilla) y el de main desplazable en Acerca de. | Son estados de unos milisegundos; main recibe el foco con «Saltar al contenido» y desde ahí se desplaza con el teclado. |
| D145 | El enlace «Saltar al contenido» mueve el foco a main sin cambiar la URL. | Con rutas de hash, #contenido se interpretaba como otra ruta. |
| D146 | La aplicación se llama ViteLab, con el eslogan «Aprende. Programa. Construye.», y el repositorio será ViteLab (ruta /ViteLab/ en GitHub Pages). El cambio es solo visible: carpetas, claves de localStorage e identificadores siguen como vite-explorer. | Decisión de Lourdes del 7 dic 2026; cambiar las claves borraría el progreso guardado. |

## Hito 7 · Parte 3 (rendimiento y pruebas)

| # | Decisión | Motivo |
|---|---|---|
| D147 | Las visuales se cargan con React.lazy, un fragmento por archivo, y un marcador de 12rem de alto mientras llegan. | Son el 40 % del código de la página de lección y cada paso solo usa una. El marcador evita saltos de diseño (CLS). |
| D148 | No se añade robots.txt ni llms.txt. | En GitHub Pages el sitio vive en /ViteLab/ y Lighthouse busca robots.txt en la raíz del dominio, que no es nuestra. La categoría Agentic Browsing de Lighthouse sigue en desarrollo. |
| D149 | No se instala ninguna herramienta de cobertura ni de análisis del bundle; el reparto del bundle se midió con los sourcemaps de un build en una carpeta temporal. | Instalar dependencias necesita el permiso de Lourdes y los sourcemaps dan el mismo dato. |

## Hito 7 · Parte 4 (despliegue)

| # | Decisión | Motivo |
|---|---|---|
| D150 | La base es `/ViteLab/` en build y en preview, y `/` en dev y en los tests. | Así preview reproduce la web publicada y el enlace de desarrollo de siempre (localhost:5173) no cambia. |
| D151 | El workflow usa Node 22 y las acciones fijadas por SHA de la guía oficial de Vite (checkout v7.0.1, setup-node v7.1.0, configure-pages v6.0.0, upload-pages-artifact v5.0.0, deploy-pages v5.0.1), y pasa lint y tests antes del build. | Es la versión de Node del ordenador de desarrollo; fijar por SHA evita cambios inesperados en las acciones; es lo que enseña la lección 50. |
| D152 | No se crea el repositorio ni se hace push: los pasos quedan en el README. | Publicar es un paso que Lourdes hará o autorizará. |
| D153 | El workflow se divide en dos jobs: build (comprobaciones, build y subida del artefacto) y deploy (needs: build). | En la primera publicación real (8 dic 2026), con todo en un solo job, deploy-pages v5.0.1 no encontró el artefacto github-pages recién subido. Con dos jobs, la publicación empieza cuando la subida ha terminado; es el esquema del workflow de ejemplo de GitHub. |
