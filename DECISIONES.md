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
| D34 | La lección 1 no cambia archivos del proyecto (startState y endState vacíos). Su cambio observable está en las visuales y el simulador. El proyecto vivo nace en la lección 3 con `npm create vite@latest`. | En las lecciones 1 y 2 todavía no hay proyecto; inventar archivos antes de crearlo confundiría el itinerario. Pendiente de confirmar con Lourdes. |
| D35 | Reto de la lección 1 de tipo "ordenar": la secuencia de peticiones del navegador con el servidor de Vite. | Comprueba la idea clave (módulos bajo demanda) y puede fallar: el orden inicial está barajado. |
| D36 | Catálogo de visuales en `src/components/visuals` (ids en `catalog.ts`). La lección solo nombra el id; el test de lecciones comprueba que existe. | Mantiene la regla "las lecciones son datos". |
| D37 | Las visuales comparativas de la lección 1 son modelos ilustrativos y lo dicen en pantalla ("no son tiempos medidos", "modelo simplificado"). | No inventar tiempos de arranque de Vite (PROMPT §9). |
| D38 | El test común de lecciones exige además: ≤ 60 palabras por paso, al menos una visual, ids de visual existentes, orden inicial distinto de la solución en retos de ordenar y respuestas correctas en posiciones variadas. | Convierte en tests la definición de éxito y la teoría mínima. |
