import type { Lesson } from '../../engine/types'
import { STYLE_L24 } from '../phase-08/lesson-24'
import {
  CABECERA_CURRENT,
  CABECERA_PARTIAL,
  CURRENT_CSS,
  INDEX_L45,
  SERVICIOS_CSS,
  SERVICIOS_L45,
  VITE_CONFIG_CURRENT,
} from '../shared/pagesProject'

const STYLE_L45 = STYLE_L24 + SERVICIOS_CSS + CURRENT_CSS

/**
 * Lección 45 · Menús y navegación
 *
 * Parte del final de la lección 43 (la 44 es opcional).
 *
 * Hechos usados (código de vite-plugin-html-inject 1.2.0, MDN «aria-current» y builds reales
 * de Vite 8.4.1, 6 dic 2026):
 * - aria-current="page" marca el enlace de la página actual; los lectores de pantalla lo
 *   anuncian. aria-current="false" es un valor válido (no es la actual).
 * - injectHTML({ replace: { undefined: 'false' } }) rellena con «false» los {=$nombre}
 *   que la página no da. Así cada página solo dice cuál es la suya.
 * - Lightning CSS escribe [aria-current=page] sin comillas.
 */
export const lesson45: Lesson = {
  id: 45,
  phase: 12,
  title: 'Menús y navegación',
  track: 'core',
  objective:
    'Marcar en el menú compartido la página en la que está el visitante, de forma visible y accesible.',
  steps: [
    {
      text: 'El menú es el mismo en todas las páginas, y eso es bueno. Pero el visitante no sabe en cuál está: ningún enlace destaca. Además, quien usa un lector de pantalla tampoco lo sabe.',
      visual: 'nav-current',
    },
    {
      text: 'El atributo aria-current="page" marca el enlace de la página actual: el lector lo anuncia como «página actual» y el CSS puede destacarlo con .menu a[aria-current="page"].',
    },
    {
      text: 'El menú vive en un include, así que cada página dice cuál es la suya con un argumento: <load src="src/partials/cabecera.html" servicios="page" />. En cabecera.html, cada enlace lleva aria-current="{=$servicios}" o aria-current="{=$inicio}".',
      visual: 'nav-current',
    },
    {
      text: "Los huecos que la página no rellena saldrían como {=$inicio}. Con injectHTML({ replace: { undefined: 'false' } }) se rellenan con false, un valor válido que significa «no es la actual».",
      visual: 'nav-current',
    },
  ],
  startState: { from: 'lesson-end', lesson: 43, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 45,
    run: [
      { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_CURRENT },
      { type: 'write', path: 'index.html', content: INDEX_L45 },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_L45 },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_CURRENT },
      { type: 'write', path: 'src/css/style.css', content: STYLE_L45 },
    ],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Menú sin marcar',
      filename: 'src/partials/cabecera.html',
      content: CABECERA_PARTIAL,
    },
    right: {
      label: 'Con aria-current',
      filename: 'src/partials/cabecera.html',
      content: CABECERA_CURRENT,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/partials/cabecera.html',
    prompt:
      'Marca la página actual: aria-current con {=$inicio} y {=$servicios} en los enlaces de cabecera.html, inicio="page" y servicios="page" en el <load /> de cada página, replace: { undefined: \'false\' } en injectHTML y un estilo para .menu a[aria-current="page"].',
    validator:
      'matches:<a href="\\./" aria-current="\\{=\\$inicio\\}">Inicio</a> && matches:<a href="servicios\\.html" aria-current="\\{=\\$servicios\\}">Servicios</a> && file-matches:index.html::<load src="src/partials/cabecera\\.html"\\s+inicio="page"\\s*/> && file-matches:servicios.html::<load src="src/partials/cabecera\\.html"\\s+servicios="page"\\s*/> && file-matches:vite.config.js::injectHTML\\(\\s*\\{\\s*replace\\s*:\\s*\\{\\s*undefined\\s*:\\s*[\'"]false[\'"] && file-matches:src/css/style.css::\\.menu a\\[aria-current=["\']?page["\']?\\]\\s*\\{',
    hints: [
      'En cabecera.html: <a href="./" aria-current="{=$inicio}">Inicio</a> y <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>.',
      'En index.html: <load src="src/partials/cabecera.html" inicio="page" />. En servicios.html, servicios="page". En vite.config.js: injectHTML({ replace: { undefined: \'false\' } }).',
      'Al final de style.css: .menu a[aria-current="page"] { text-decoration: underline; text-underline-offset: 0.25em; }',
    ],
    solution: {
      explanation:
        'En la vista previa, Inicio sale subrayado en la portada y Servicios en su página. Con npm run build, cada HTML de dist/ lleva aria-current="page" en su enlace y "false" en el otro.',
      actions: [
        { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_CURRENT },
        { type: 'write', path: 'index.html', content: INDEX_L45 },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_L45 },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_CURRENT },
        { type: 'write', path: 'src/css/style.css', content: STYLE_L45 },
      ],
    },
  },
  verification: [
    {
      question: '¿Para qué sirve aria-current="page"?',
      options: [
        'Para que el enlace abra la página en otra pestaña',
        'Para indicar el enlace de la página actual, también a los lectores de pantalla',
        'Para precargar la página',
      ],
      answer: 1,
      explanation:
        'Lo anuncian los lectores de pantalla y lo puede usar el CSS. Un color distinto, solo, no llega a quien no ve la pantalla.',
      hints: ['Vuelve al paso 2.', 'ARIA es accesibilidad.', '«current» significa actual.'],
    },
    {
      question:
        "Sin replace: { undefined: 'false' }, ¿qué recibe el enlace Inicio en servicios.html?",
      options: [
        'aria-current="false"',
        'Nada: el atributo desaparece',
        'aria-current="{=$inicio}"',
      ],
      answer: 2,
      explanation:
        'servicios.html no da inicio="…", y el plugin deja el hueco tal cual. Es un valor no válido.',
      hints: ['Vuelve al paso 4.', 'Lo viste en la lección 42.', 'El hueco se queda.'],
    },
    {
      question: 'Añades contacto.html. ¿Qué tienes que cambiar en las otras páginas?',
      options: [
        'Nada: cada página solo da su propio argumento',
        'Añadir contacto="false" en cada una',
        'Copiar el menú en cada una',
      ],
      answer: 0,
      explanation:
        'Con replace.undefined, los huecos sin valor son «false». Solo cambian cabecera.html (el enlace nuevo) y contacto.html.',
      hints: [
        'Piensa en replace.undefined.',
        '¿Quién rellena los huecos vacíos?',
        'Ninguna otra página.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'El menú compartido sabe en qué página está gracias a un argumento del include y a aria-current.',
    liveDemo:
      'Navega entre Inicio y Servicios en la vista previa y enseña el subrayado. Quita replace.undefined y enseña {=$inicio} en la visual.',
    commonMistake:
      'Marcar la página actual solo con un color: no es accesible. aria-current lo dice a todos.',
    minutes: 15,
  },
  unlocks: 46,
}
