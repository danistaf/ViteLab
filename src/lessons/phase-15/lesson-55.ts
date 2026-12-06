import { MAIN_JS_L55, PAGINA_CONTACTO_JS } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'
import { CABECERA_L55, CONTACTO_HTML, VITE_CONFIG_L55 } from '../shared/finalProject'

/**
 * Lección 55 · Construcción de la landing multipágina
 *
 * Parte del final de la lección 45 (las fases 13 y 14 llegan en el Hito 6). Al empezar, main.js
 * ya no carga contacto.js con import() y existe src/js/pagina-contacto.js.
 *
 * Hechos usados (builds reales de Vite 8.4.1 con vite-plugin-html-inject 1.2.0, 6 dic 2026):
 * - Con input: ['index.html', 'servicios.html', 'contacto.html'] hay tres entradas; contacto.js
 *   lo importa solo pagina-contacto.js, así que va dentro de contacto-….js. 13 módulos.
 * - Lo común (utilidades.js y el CSS) sigue en utilidades-….js y utilidades-….css.
 */
export const lesson55: Lesson = {
  id: 55,
  phase: 15,
  title: 'Construcción de la landing multipágina',
  track: 'core',
  objective:
    'Terminar la web con una tercera página, Contacto, usando todo lo aprendido: includes, menú compartido y varias páginas en el build.',
  steps: [
    {
      text: 'Tu web ya tiene Inicio y Servicios. Falta Contacto: hasta ahora era un enlace a #contacto que cargaba el formulario con import(). En el proyecto final será una página de verdad, con su propia dirección.',
      visual: 'pages-build',
    },
    {
      text: 'Ya está preparado: main.js no carga el formulario y src/js/pagina-contacto.js lo muestra en <main id="app">. Importa contacto.js de forma normal, porque en esa página siempre hace falta.',
    },
    {
      text: 'Una página nueva son tres cambios: el HTML (contacto.html, con la cabecera y el pie como includes), el enlace en el menú compartido (cabecera.html) y la entrada en input de vite.config.js.',
    },
    {
      text: 'El menú marca la página actual con un argumento: <load src="src/partials/cabecera.html" contacto="page" /> y aria-current="{=$contacto}" en el enlace. replace.undefined pone «false» en las demás páginas.',
      visual: 'nav-current',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 45,
    patch: {
      add: {
        'src/js/main.js': { kind: 'text', content: MAIN_JS_L55 },
        'src/js/pagina-contacto.js': { kind: 'text', content: PAGINA_CONTACTO_JS },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 55,
    run: [
      { type: 'write', path: 'contacto.html', content: CONTACTO_HTML },
      { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_L55 },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L55 },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: { type: 'visual', visual: 'pages-build' },
  challenge: {
    type: 'edit-file',
    file: 'contacto.html',
    prompt:
      'Crea contacto.html (cabecera con contacto="page", <main id="app"></main>, pie y el script /src/js/pagina-contacto.js), enlázala en cabecera.html, añádela a input y ejecuta npm run build hasta ver dist/contacto.html.',
    validator:
      'matches:<load src="src/partials/cabecera\\.html"\\s+contacto="page"\\s*/> && matches:<main id="app"></main> && matches:<load src="src/partials/pie\\.html"\\s*/> && matches:<script type="module" src="/src/js/pagina-contacto\\.js"></script> && matches:<title>[^<]*Contacto[^<]*</title> && file-matches:src/partials/cabecera.html::<a href="contacto\\.html" aria-current="\\{=\\$contacto\\}">Contacto</a> && file-matches:vite.config.js::\\binput\\s*:[\\s\\S]*contacto\\.html && file-exists:dist/contacto.html',
    hints: [
      'Copia servicios.html como contacto.html y cambia el título, el argumento de la cabecera, el <main> y el script.',
      "En cabecera.html: <a href=\"contacto.html\" aria-current=\"{=$contacto}\">Contacto</a>. En vite.config.js: input: ['index.html', 'servicios.html', 'contacto.html'].",
      'contacto.html: <title>Contacto · Mi web</title>, <load src="src/partials/cabecera.html" contacto="page" />, <main id="app"></main>, <load src="src/partials/pie.html" /> y <script type="module" src="/src/js/pagina-contacto.js"></script>. Luego, npm run build.',
    ],
    solution: {
      explanation:
        'dist/ tiene tres páginas. contacto-….js lleva pagina-contacto.js y contacto.js; utilidades-….js y el CSS siguen siendo comunes. Con npm run preview, pulsa Contacto en el menú: la página tiene su propia dirección y el enlace sale marcado.',
      actions: [
        { type: 'write', path: 'contacto.html', content: CONTACTO_HTML },
        { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_L55 },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L55 },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: 'Creas contacto.html pero no la añades a input. ¿Qué pasa en GitHub Pages?',
      options: [
        'Funciona igual que en npm run dev',
        'contacto.html no está en dist/ y la dirección da 404',
        'Vite la añade sola porque está enlazada en el menú',
      ],
      answer: 1,
      explanation:
        'npm run dev entrega cualquier .html del proyecto, pero vite build solo construye las páginas de input.',
      hints: ['Lo viste en la lección 43.', 'Dev y build no se comportan igual.', 'Mira dist/.'],
    },
    {
      question:
        '¿Por qué pagina-contacto.js importa contacto.js de forma normal y no con import()?',
      options: [
        'Porque import() no funciona en una web multipágina',
        'Porque en esa página el formulario siempre hace falta: cargarlo aparte solo añadiría una petición',
        'Porque contacto.js es demasiado grande',
      ],
      answer: 1,
      explanation:
        'import() compensa cuando algo puede no usarse. En contacto.html el formulario es el contenido de la página.',
      hints: ['Repasa la lección 23.', '¿Cuándo se usa el formulario?', 'Siempre, en esa página.'],
    },
    {
      question: '¿Cuántos archivos tocas para añadir una cuarta página con el menú?',
      options: [
        'La página nueva, cabecera.html y vite.config.js',
        'Todas las páginas, para copiar el menú',
        'Solo la página nueva',
      ],
      answer: 0,
      explanation:
        'Gracias a los includes, el menú está en un solo archivo. input le dice al build que la construya.',
      hints: ['Cuenta los cambios del reto.', 'El menú es un include.', 'Tres archivos.'],
    },
  ],
  presenter: {
    keyIdea:
      'Una página nueva en una web con Vite son tres cambios: el HTML con sus includes, el enlace del menú compartido y input.',
    liveDemo:
      'Crea contacto.html en directo copiando servicios.html. Olvida añadirla a input, haz npm run build y npm run preview para enseñar que Contacto muestra la portada. Corrige y repite.',
    commonMistake: 'Olvidar input: en npm run dev todo funciona y el error aparece al publicar.',
    minutes: 20,
  },
  unlocks: 56,
}
