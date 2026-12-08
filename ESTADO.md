# Estado del proyecto

Última actualización: 7 dic 2026 (Hito 7 aprobado)

## Hitos

| Hito | Contenido | Estado |
|---|---|---|
| 0 | Plan: arquitectura, esquema de lección, componentes | ✅ Aprobado (`HITO-0-PLAN.md`) |
| 1 | Esqueleto: layout, rutas, estado, progreso, Sin bloqueos, presentador básico | ✅ Aprobado |
| 2 | Motor: vfs, terminal (fases 1 a 3), árbol, vista previa, evaluador, CompareView | ✅ Aprobado |
| 3 | Lecciones 1 a 8 | ✅ Aprobado |
| 4 | Fases 4 a 8 (lecciones 9 a 27) | ✅ Aprobado (fases 4 a 8) |
| 5 | Fases 12 y 15 | ✅ Aprobado |
| 6 | Fases 9 a 11, 13 y 14 | ✅ Aprobado |
| 7 | Pulido: timeline, accesibilidad, rendimiento, pruebas, GitHub Pages | ✅ Aprobado |

## Qué está hecho

**Hito 7, parte 4: despliegue en GitHub Pages preparado (aprobada)**

- `vite build` y `vite preview` usan la base `/ViteLab/`; `npm run dev` y los tests siguen en la raíz. Comprobado con vite preview en http://localhost:4173/ViteLab/ (portada, fases, timeline y lecciones 1, 25, 26 y 58, sin errores 404).
- Workflow `.github/workflows/deploy.yml`: lint, tests y build, y publicación con las acciones oficiales de Pages, fijadas por SHA como en la guía de Vite.
- README con los pasos para crear el repositorio ViteLab y publicar. No se ha creado ningún repositorio ni se ha hecho push.

**Hito 7, parte 3: rendimiento y pruebas (aprobada)**

- Las 59 visuales se descargan cuando aparecen (React.lazy, un fragmento por archivo de visuales), con un hueco reservado mientras llegan. El fragmento de la página de lección pasa de 304 kB (100 kB con gzip) a 166 kB (60 kB con gzip).
- Lighthouse 13.7.0 sobre el build (vite preview, lección 1): en móvil, rendimiento de 91 a 95 y LCP de 3,4 s a 3,0 s; en escritorio, 100. Accesibilidad y buenas prácticas, 100.
- Test nuevo que carga cada una de las 59 visuales. prefers-reduced-motion ya se respetaba: regla global en CSS y useReducedMotion en todos los componentes animados.
- 620 tests. Lint y build pasan.

**Hito 7, parte 2: accesibilidad, teclado, móvil y nombre ViteLab (aprobada)**

- Auditoría con axe-core 4.14.1 en Chrome sin interfaz: las 5 páginas y cada paso de las 58 lecciones, en escritorio (tema claro y oscuro) y a 375 px. Los scripts están en la carpeta temporal a11y/.
- Correcciones: color de acento #b93a14 y resaltado #875c00 (antes #d9481f y #b07800, que no llegaban a 4,5:1); títulos en orden (Observa, Reto, Verificación y Notas pasan a h2; los títulos de las visuales dejan de ser h4); bloques de código desplazables con foco de teclado; el flujo de GitHub Actions ya no atenúa los pasos en espera con transparencia; el enlace «Saltar al contenido» llevaba a «Página no encontrada» y ahora mueve el foco sin cambiar de página.
- A 375 px ninguna página ni pestaña de lección desborda en horizontal.
- La aplicación se llama ViteLab y la portada muestra el eslogan «Aprende. Programa. Construye.». Carpetas, claves de almacenamiento e identificadores internos no cambian.
- 560 tests. Lint y build pasan.

**Hito 7, parte 1: timeline y carga por fase (aprobada)**

- Las lecciones se descargan por fase (`src/lessons/registry.ts`, un fragmento por fase con `import.meta.glob`). Al abrir una lección se cargan también las fases a las que apuntan sus instantáneas. El build ya no avisa de fragmentos de más de 500 kB: el principal pasa de 862 kB a 337 kB.
- Los minutos de cada lección están en el índice del curso, para que la página de Fases no tenga que cargar las lecciones; un test comprueba que coinciden con las notas de presentador.
- Timeline del proyecto (`#/timeline`, enlazada en la barra superior): 13 paradas, 9 del itinerario núcleo y 4 desvíos avanzados. Cada una muestra el árbol de archivos (sin node_modules, dist ni .git), el contenido del archivo elegido, los cambios respecto a la parada anterior de su camino y la vista previa. Se recorre con las flechas, Inicio y Fin.
- 559 tests. Lint y build pasan.

**Hito 6: fase 14, lecciones 51 a 54 (aprobada)**

- La 51 parte del final de la 50. Capturas reales del 7 dic 2026: vite-plugin-compression2 2.5.4, cabeceras de GitHub Pages (curl a pages.github.com) y Lighthouse 13.7.0 sobre vite preview, en móvil y escritorio.
- Lección 51: compresión gzip y brotli con vite-plugin-compression2 (tamaños reales con zlib, threshold y archivos de public/). Lección 52: caché (max-age=600 de Pages, ETag y 304, nombres con hash; reto de predicción). Lección 53: Lighthouse (cinco categorías; se corrigen la meta description y el contraste del menú, 4,05:1). Lección 54: Core Web Vitals (umbrales, width y height en la portada, fetchpriority="high").
- Motor nuevo en `src/engine/perf/`: compression.ts, cache.ts y lighthouse.ts. Archivos binarios en el vfs (.gz y .br).
- El build simulado ordena los HTML junto a los assets por tamaño y el hash de cada JS depende de su CSS, como en Vite real. Los JS desde la lección 46 son ahora builds reales capturados.
- Cuatro visuales: compression-sizes, cache-visits, lighthouse-report y web-vitals.
- Las 58 lecciones están escritas.
- 547 tests (14 de la fase 14). Lint y build pasan.

**Hito 6: fase 13, lecciones 46 a 50 (aprobada)**

- La 46 parte del final de la 45. Herramientas reales capturadas el 7 dic 2026: ESLint 10.16.0 (con @eslint/js y globals), Prettier 3.10.2, Husky 9 y lint-staged 17.7.0.
- Lección 46: ESLint (configuración plana, no-unused-vars y no-undef, globals.browser e ignores para dist/). Lección 47: Prettier (.prettierrc, --check y --write, con diff). Lección 48: Husky (husky init, hook pre-commit, fallo real «Missing script: test», --no-verify). Lección 49: lint-staged (solo archivos preparados). Lección 50: comprobaciones en el workflow de GitHub Actions antes del build, simuladas sobre el commit publicado.
- Motor nuevo en `src/engine/quality/`: eslint.ts, prettier.ts (base de salidas reales `src/content/prettierKnowledge.ts` y formato aproximado que lo dice), husky.ts, lintStaged.ts, ci.ts. git respeta los .gitignore anidados y ejecuta el hook pre-commit; los resultados llevan código de salida.
- Cinco visuales: eslint-report, prettier-diff, hook-flow, staged-tasks y ci-checks.
- 513 tests (29 de la fase 13). Lint y build pasan.

**Hito 6: fase 11, lecciones 37 a 39 (aprobada)**

- La 37 parte del final de la 36. main.js se reparte en `src/js/secciones/` (portada.js, pie.js y contacto.js); el build de ese estado es el real de Vite 8.4.1 (12 módulos, index-….js 3,38 kB, contacto idéntico).
- Lección 37: arquitectura por capas (entrada, secciones, utilidades) con el mapa de imports del proyecto. Lección 38: convenciones de nombres, con un PieDePagina.js que hay que renombrar y la diferencia real entre Windows (no distingue mayúsculas, capturado) y Linux. Lección 39: responsabilidades, escalabilidad y mantenimiento, con README.md.
- Tres visuales nuevas que leen el proyecto: architecture-map, naming-check y responsibility-check.
- 459 tests. Lint y build pasan.

**Hito 6: fase 10, lecciones 33 a 36 (aprobada)**

- La 33 parte del final de la 32 (cadena avanzada).
- Plugins propios en vite.config.js (`src/engine/config/plugins.ts`): se leen sin ejecutarlos y sus console.log salen en la terminal en el orden real de Vite 8.4.1, en build, al arrancar dev y al reiniciar el servidor.
- rollup-plugin-visualizer 7.3.0: `npm install -D rollup-plugin-visualizer` (27 paquetes, real) y `visualizer()` en plugins; el build escribe stats.html en la raíz (contenido reducido, marcado como simulado).
- Lección 33: qué es un plugin, tubería de hooks de build y de dev, enforce y apply, y el reto de escribir el plugin aviso. Lección 34: plugins oficiales, @vitejs/plugin-legacy con su build real (no se instala) y cómo elegir un plugin. Lección 35: el visualizador y stats.html en .gitignore. Lección 36: mapa del bundle y el ejemplo real de lodash (74,13 kB) frente a lodash-es (5,65 kB).
- Tres visuales nuevas: plugin-pipeline, legacy-build y bundle-map (treemap accesible con teclado). Validadores nuevos: plugin-log y visualizer.
- Salidas comprobadas con Vite 8.4.1 real (`src/lessons/phase-10.real.json` y `src/content/pluginFiles.ts`).
- 438 tests. Lint y build pasan.

**Hito 6: fase 9, lecciones 28 a 32 (aprobada)**

- Las fases avanzadas salen del curso principal: la 28 parte del final de la 27 y la 40 sigue partiendo de la 27, así que la cadena principal no cambia.
- Lectura de vite.config.js sin ejecutarlo (`src/engine/config/viteConfig.ts`): base (también como ternario con `command` o `mode` dentro de una función), server.port, preview.port, resolve.alias, server.proxy, build.outDir y build.minify.
- Variables de entorno (`src/engine/config/env.ts`): .env, .env.local, .env.[modo] y .env.[modo].local con su prioridad; solo las VITE_ llegan a import.meta.env, en dev, en el HTML y escritas en el build.
- Terminal: puertos de la config, `--mode`, `npx vite …`, `npx vitest run`, `npm test`, `npm install -D vitest` y reinicio del servidor al guardar vite.config.js. outDir y minify no se simulan: la terminal lo avisa y la lección enseña la salida real.
- Simulador de Vitest (`src/engine/test/vitest.ts`) para un conjunto cerrado de pruebas sobre utilidades.js (toBe, toEqual, toMatch, toContain), con el formato real de Vitest 5.1.2.
- Lección 28: sandbox de vite.config.js y reto del puerto 3000. Lección 29: alias @ (con los errores reales si falta). Lección 30: .env y .env.production. Lección 31: configuración como función de command y modo staging. Lección 32: server.proxy (tres casos reales) y Vitest, con el fallo real del espacio duro de Intl.
- Cinco visuales nuevas: config-sandbox, alias-resolver, env-sandbox, proxy-flow y vitest-run. Validadores nuevos: alias, config-base, proxy y vitest.
- Builds, errores, URLs de dev y preview, salidas de Vitest e instalación comprobados con Vite 8.4.1 y Vitest 5.1.2 reales (`src/lessons/phase-09.real.json`).
- 408 tests. Lint y build pasan.

**Hito 5: fase 15, lecciones 55 a 58 (aprobada)**

- La lección 55 parte del final de la 45 (las fases 13 y 14 llegan en el Hito 6). Contacto pasa a ser una página: contacto.html con la cabecera y el pie como includes, el enlace en el menú compartido con `aria-current` y la página en `input`. main.js ya no usa `import()`; `src/js/pagina-contacto.js` importa contacto.js.
- Lección 56: repaso del build final con una visual que explica cada archivo de dist/ (minificado, hash, común, optimizado, generado por imagetools, copiado de public/) y lo que descarga cada página. Reto de predecir dónde acaba contacto.js.
- Lección 57: `git status`, `git add .`, commit con Conventional Commits y `git push`. Visual con la carpeta, el repositorio local y lo publicado en GitHub; antes del push, la web publicada es la de la lección 11.
- Lección 58: lista de comprobación profesional calculada con el proyecto (base, .gitignore, workflow, input, build, idioma/título/descripción, imágenes, aria-current, 404 propia y publicación). El reto la pone en verde: `<meta name="description">` en cada página, `public/404.html`, commit y push. Validador `checklist`.
- Builds del proyecto final comprobados byte a byte con Vite 8.4.1 real (tres estados).
- 369 tests. Lint y build pasan.

**Hito 5: fase 12, lecciones 40 a 45 (aprobada)**

- La lección 40 parte del final de la 27 (las fases 9 a 11 llegan en el Hito 6): se añade servicios.html, que copia la cabecera y el pie. Visual de líneas repetidas entre páginas. En dev se ve, pero vite build solo construye index.html.
- Lección 41: `npm install -D vite-plugin-html-inject` (1.2.0) y `<load src="src/partials/cabecera.html" />`. Visual de la página escrita frente a la que recibe el navegador. Error real si la ruta del include está mal (500 en dev, build detenido).
- Lección 42: componente con argumentos (`{=$titulo}`) para las tarjetas de servicios.
- Lección 43: `input` (opción de nivel superior de vite.config) con las dos páginas; el build crea el fragmento común `utilidades-….js` y su CSS. Visual de qué carga cada página y qué se reutiliza de la caché al navegar.
- Lección 44 (opcional): `servicios/index.html`, `%BASE_URL%` y tabla de qué responde cada URL en vite preview y en GitHub Pages.
- Lección 45: `aria-current` en el menú compartido con un argumento por página y `replace: { undefined: 'false' }`.
- La vista previa navega entre páginas (barra de dirección, botón Volver) y, como Vite, responde con index.html a una página que no existe, con un aviso.
- Builds de varias páginas comprobados byte a byte con Vite 8.4.1 real (HTML, CSS, JS y tamaños). Validador `file-not-matches`.
- 340 tests. Lint y build pasan.

**Hito 4: fase 8, lecciones 24 a 27 (aprobada)**

- Lección 24: la foto `portada.jpg` (1600 × 900, 260 kB) se importa desde main.js; `new URL(…, import.meta.url)` como alternativa; `public/` sin hash frente a `src/` con hash. Visual con el destino en dist/ de cada imagen del proyecto. Vite no optimiza imágenes.
- Lección 25: `vite-plugin-image-optimizer` con sharp y svgo. Sin opciones es sin pérdida y deja la foto igual («skipped»); con `jpg: { quality: 75 }` baja a 75,95 kB. Visual con tres configuraciones y el registro real del plugin.
- Lección 26: `vite-imagetools` y `?format=webp` dentro de `<picture>` con el JPEG de respaldo. Comparador con recortes reales en JPEG, WebP y AVIF a calidades 30, 50, 75 y 90.
- Lección 27: `?w=480;960;1600&format=webp&as=srcset` y `sizes`. Visual con el ancho de la ventana y la densidad de píxeles para ver qué archivo se descarga.
- Motor de imágenes (`src/engine/images`): plugins leídos de vite.config.js, error real si falta el paquete, salidas de imagetools, optimización y registro del plugin con pesos medidos con sharp. JS de dist/ de los builds reales de la fase. Validador `file-matches`. La vista previa muestra el logo y la foto reales.
- 298 tests. Lint y build pasan.

**Hito 4: fase 7, lecciones 20 a 23 (aprobada)**

- Lección 20: módulos ES con `src/js/utilidades.js`; el reto añade el import que falta. `import.meta.env` (dev frente a build) e `import.meta.url`. La vista previa recibe `import.meta.env` como en Vite y el pie muestra el modo.
- Lección 21: minificación con Oxc, comparando el build real con `build.minify: false`; reto de predecir cómo queda `import.meta.env.MODE`.
- Lección 22: tree shaking con un laboratorio de 8 builds reales; quitar un import que no se usa no cambia ni un byte de dist/.
- Lección 23: `import()` dinámico; el build crea `contacto-….js`, que llega al pulsar «Contacto», y se ve el coste del ayudante de precarga.
- Motor JS (`src/engine/js`): fragmentos por `import()`, contenido real de Vite 8.4.1 cuando el código coincide con una captura (sin contar comentarios, espacios ni comillas) y aproximación avisada si no. Cuenta de módulos y tamaños iguales a los reales. Validador `not-matches`.
- Arreglado: en la vista previa, un enlace a `#ancla` dejaba el iframe en blanco.
- 263 tests. Lint y build pasan.

**Hito 4: fase 6, lecciones 15 a 19 (aprobada)**

- Lección 15: `npm install -D autoprefixer` y `postcss.config.js`; el CSS que sirve `npm run dev` gana `-webkit-user-select` y `-webkit-backdrop-filter`.
- Lección 16 (sandbox): consultas de Browserslist y `build.cssTarget`, con el CSS real del alumno; el reto añade `"browserslist": ["defaults", "safari >= 15"]` a package.json. Enseña que en Vite 8 Browserslist guía a Autoprefixer y el build sigue a `build.cssTarget`.
- Lección 17 (opcional): Sass con `sass-embedded`, variables, anidamiento y el error real si falta el paquete.
- Lección 18: minificación con Lightning CSS, tamaños con y sin gzip y reto de predecir cómo queda un color.
- Lección 19: respaldos, `@supports` y soporte por navegador; el reto deja un fondo opaco y el translúcido dentro de `@supports`.
- Motor CSS (`src/engine/css`): Autoprefixer, Sass y la minificación de Lightning CSS simulados y comprobados byte a byte con Vite 8.4.1 real. `npm install <paquete>` en la terminal para autoprefixer, sass-embedded y postcss. Validadores `installed`, `dev-css-contains`, `browserslist` y `once`.
- 231 tests. Lint y build pasan.

**Hito 4: fase 5, lecciones 12 a 14 (aprobada)**

- Lección 12: qué se publica (solo dist/), comprobador de qué subir y build + preview antes de subir.
- Lección 13 (demo estrella): la web publicada en `alumno.github.io/mi-web/` da 404 sin `base`; el alumno crea `vite.config.js` con `base: '/mi-web/'`, vuelve a construir y la tabla de peticiones pasa a verde.
- Lección 14: flujo completo con GitHub Actions animado, reto de ordenar los pasos del workflow y `.github/workflows/deploy.yml` de la documentación de Vite en el proyecto.
- Motor: build y vista previa con `base` (corregido un doble prefijo en las imágenes), validador `dist-base`, retos de ordenar que aplican su solución al proyecto y borradores que se descartan si la lección cambia.
- 176 tests. Lint y build pasan.

**Hito 4: fase 4, lecciones 9 a 11 (aprobada)**

- Git simulado en la terminal con salidas reales (init, status, add, commit, log, branch, switch, merge, remote, push). El repositorio viaja con el proyecto y no se ve en el árbol.
- Lección 9: git init, .gitignore y primer commit. Lección 10: main, remoto origin, push y rama feature/menu. Lección 11: Conventional Commits, fusión en main, push y git log.
- Visuales nuevas: zonas de git con el proyecto real, modelo de ramas main y feature, clasificador de commits.
- 154 tests. Lint y build pasan.

**Hito 3: lecciones 2 a 8**

- Lecciones 2 a 8 en `src/lessons/phase-01` a `phase-03`, con el mismo ciclo que la lección 1. El proyecto `mi-web` nace en la lección 3 y avanza: limpieza y estructura definitiva (4), logo y ruta rota (5), cambio de color con HMR (6), build con `dist/` (7) y preview con `dist/` desactualizado (8).
- Siete visuales nuevas: comprobador de Node, plantilla que aparece archivo a archivo, estructura y clasificación de archivos, comprobador de rutas, pestaña Network, hash y caché, y dev frente a preview. Las tres últimas de rutas, Network y preview usan el proyecto real de la lección.
- Motor: crear, mover, renombrar y borrar desde el panel Proyecto; validadores de estructura; instantáneas con build; alternativas en retos de terminal; aviso 404 en la vista previa.
- Cada lección recuerda lo hecho por el alumno al salir y volver (localStorage), con opción de empezar desde cero.
- 131 tests (lecciones, proyecto del curso, caminos alternativos del alumno, operaciones de archivos). Lint y build pasan.

**Hito 3: lección 1**

- `src/lessons/phase-01/lesson-01.ts`: «¿Qué es Vite y por qué existe?» con 5 pasos, 3 visuales animadas e interactivas (carrera de arranque, deslizador de módulos, HMR frente a recarga completa), demo del simulador en modo dev, reto de ordenar, 3 preguntas de verificación y notas de presentador (8 min).
- Catálogo de visuales (`src/components/visuals`) y test común de lecciones ampliado. 70 tests; lint y build pasan.
- Las lecciones 12 a 58 siguen mostrando la lección de ejemplo del motor.


**Hito 2 (motor)**

- Sistema de archivos virtual inmutable (`src/engine/vfs`): leer, escribir, mover, borrar, carpetas vacías, parches, árbol y diferencias por archivo y por línea.
- Instantáneas por lección resueltas como "otra instantánea + parche" (`src/engine/snapshots`).
- Terminal simulada (`src/engine/terminal`) con salidas reales capturadas: `node -v`, `npm -v`, `git --version`, `npm create vite@latest`, `cd`, `ls`, `cat`, `npm install`, `npm run dev/build/preview`, `clear`, `help`. Comandos desconocidos muestran ayuda. Historial con ↑/↓ y autocompletado con Tab.
- Simulador (`src/engine/simulator`): grafo de módulos, peticiones bajo demanda en dev, decisión de HMR (CSS en caliente, JS/HTML recarga completa), build con estructura real de `dist/` y preview.
- Vista previa en iframe con sandbox, con HMR de CSS sin recarga y aviso de rutas rotas.
- Evaluador de retos (terminal, editar archivo, ordenar, predecir, configurar), validadores con nombre y gestión de 3 intentos con pistas y solución razonada.
- Componentes: FileTree (ARIA tree con teclado y marcas nuevo/modificado), FileEditor, Terminal, PreviewFrame, SimulatorView (SVG + Motion, respeta reduced motion), CompareView genérico (interruptor o deslizador; tamaño, nombre y líneas), ChallengeRunner, HintBox, VerificationQuiz, ChangesView ("Ver cambios") y reinicio de lección.
- Ciclo completo de lección: pasos → demostración → reto → verificación → recompensa y desbloqueo, con métricas de intentos y pistas.
- Lección de ejemplo del motor y test común de lecciones (la solución lleva de startState a endState y el reto puede fallar).
- 61 tests. Lint, tests y build pasan.


**Hito 1 (esqueleto)**

- Proyecto Vite 8 + React 19 + TypeScript estricto, ESLint, Prettier y Vitest configurados.
- Rutas con hash: Inicio (nombre y autor), Lección, Fases, Progreso, Acerca de y Timeline (vacía).
- Layout de cuatro paneles (Explicación, Proyecto, Terminal, Vista previa); por debajo de 900 px pasan a pestañas accesibles con teclado. Terminal y vista previa llevan la etiqueta "Simulado".
- Pie persistente "Vite Explorer · Creado por Daniel Roselló".
- Estado con Zustand: progreso (lecciones superadas, "para repasar", métricas de intentos y pistas) guardado en localStorage con versión de esquema, y ajustes.
- Barra de progreso con porcentaje, misiones y logros de fase. Página de progreso con exportación JSON y reinicio.
- Interruptor Sin bloqueos y bloqueo secuencial de lecciones.
- Modo presentador básico: notas de la lección, navegación libre, texto grande, pantalla completa, atajos de teclado y minutos por fase en la página de Fases.
- Índice del curso con las 58 lecciones y 15 fases (`src/content/curriculum.ts`), tipos del contrato de lección (`src/engine/types.ts`) y `src/content/versiones.ts` con marcadores.
- 18 tests (desbloqueo, progreso, layout, pestañas, presentador). Lint, tests y build pasan.

## Qué falta

- Publicar: crear el repositorio ViteLab en GitHub y hacer push (pasos en el README).

## Cómo arrancar

```powershell
npm install
npm run dev
```

Abre http://localhost:5173. Comprobaciones: `npm run lint`, `npm test`, `npm run build`.

## Para retomar en una conversación nueva

Lee `PROMPT.md`, `DECISIONES.md` y `ESTADO.md`. Continúa con el siguiente hito pendiente según `ESTADO.md`.
