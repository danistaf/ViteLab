import { VITE_CONFIG_L33, VITE_CONFIG_L35 } from '../../content/pluginFiles'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import type { Lesson } from '../../engine/types'

const template = VANILLA_TEMPLATE['.gitignore']
/** .gitignore de la plantilla con el informe del visualizador */
export const GITIGNORE_L35 = `${template?.kind === 'text' ? template.content : ''}
# Informe de rollup-plugin-visualizer
stats.html
`

/**
 * Lección 35 · Plugins útiles
 *
 * Hechos usados (README de rollup-plugin-visualizer y ejecuciones reales con Vite 8.4.1 y el
 * proyecto de la lección 33, 7 dic 2026):
 * - npm install -D rollup-plugin-visualizer: «added 27 packages» (versión 7.3.0).
 * - Con visualizer() en plugins, el informe de npm run build es idéntico y aparece stats.html
 *   en la raíz del proyecto (184 213 bytes), no en dist/.
 * - Con template: 'raw-data' escribe los mismos datos en JSON (los que usa la lección 36).
 */
export const lesson35: Lesson = {
  id: 35,
  phase: 10,
  title: 'Plugins útiles',
  track: 'advanced',
  objective:
    'Instalar rollup-plugin-visualizer para ver de qué está hecho el JavaScript de dist/, y saber qué otros plugins del curso merecen la pena.',
  steps: [
    {
      text: 'Algunos plugins no cambian tu web: te dan información. rollup-plugin-visualizer dibuja un mapa del JavaScript final: cada rectángulo es un módulo y su área, lo que ocupa. Funciona con Vite porque Vite 8 construye con Rolldown, que acepta plugins de Rollup.',
    },
    {
      text: "Se instala como dependencia de desarrollo: npm install -D rollup-plugin-visualizer. Después se importa en vite.config.js con import { visualizer } from 'rollup-plugin-visualizer' y se añade visualizer() a la lista plugins.",
    },
    {
      text: 'npm run build escribe el mismo informe de siempre: el plugin no dice nada en la terminal. Pero en la raíz del proyecto aparece stats.html, una página de unos 184 kB que se abre en el navegador. Así se ve con tu proyecto:',
      visual: 'bundle-map',
    },
    {
      text: 'stats.html se genera en cada build: no hace falta guardarlo en Git. Añade una línea stats.html a .gitignore, como ya están node_modules y dist.',
    },
    {
      text: 'Otros plugins útiles que ya conoces: vite-imagetools (versiones de una imagen desde el import), vite-plugin-image-optimizer (comprime al construir) y vite-plugin-html-inject (includes de HTML). Los tres resuelven algo que Vite no hace de serie.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 34, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 35,
    run: [
      { type: 'command', input: 'npm install -D rollup-plugin-visualizer' },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L35 },
      { type: 'write', path: '.gitignore', content: GITIGNORE_L35 },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Sin visualizer', filename: 'vite.config.js', content: VITE_CONFIG_L33 },
    right: { label: 'Con visualizer()', filename: 'vite.config.js', content: VITE_CONFIG_L35 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Instala rollup-plugin-visualizer (npm install -D rollup-plugin-visualizer), impórtalo en vite.config.js con import { visualizer } from 'rollup-plugin-visualizer' y añade visualizer() a la lista plugins. Añade stats.html a .gitignore y ejecuta npm run build.",
    validator:
      'installed:rollup-plugin-visualizer && visualizer && plugin-log:buildStart && file-matches:.gitignore::^stats\\.html\\s*$ && file-exists:stats.html',
    hints: [
      'Primero la instalación en la terminal; después vite.config.js; al final .gitignore y npm run build.',
      "La importación va con llaves: import { visualizer } from 'rollup-plugin-visualizer'. En la lista: plugins: [imagetools(), ViteImageOptimizer(…), aviso(), visualizer()].",
      'stats.html aparece al construir, en la raíz del proyecto (no en dist/). Si no está, ejecuta npm run build otra vez.',
    ],
    solution: {
      explanation:
        'El informe de npm run build es el mismo de antes y en la raíz aparece stats.html. En tu ordenador, ábrelo con el navegador para ver el mapa; aquí lo tienes en la visual.',
      actions: [
        { type: 'command', input: 'npm install -D rollup-plugin-visualizer' },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L35 },
        { type: 'write', path: '.gitignore', content: GITIGNORE_L35 },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: '¿Dónde deja rollup-plugin-visualizer el archivo stats.html?',
      options: [
        'En dist/, junto a la web',
        'En la raíz del proyecto, fuera de dist/',
        'En node_modules/',
      ],
      answer: 1,
      explanation:
        'Por defecto lo escribe en la raíz: no forma parte de la web publicada. Por eso se añade a .gitignore.',
      hints: ['Vuelve al paso 3.', 'Mira el árbol de archivos tras el build.', 'No se publica.'],
    },
    {
      question: '¿Cambia la salida de npm run build en la terminal al añadir visualizer()?',
      options: [
        'Sí: escribe una línea por módulo',
        'Sí: los archivos pesan más',
        'No: es idéntica; solo aparece stats.html',
      ],
      answer: 2,
      explanation:
        'Comprobado con Vite 8.4.1: mismos archivos, mismos pesos y ningún mensaje del plugin.',
      hints: ['Compara los dos builds.', 'El plugin solo mira.', '¿Toca algo de dist/?'],
    },
    {
      question: '¿Por qué funciona un plugin de Rollup en Vite 8?',
      options: [
        'Porque Vite 8 construye con Rolldown, que acepta plugins con la misma interfaz que Rollup',
        'Porque Vite lleva Rollup dentro y lo usa en dev',
        'No funciona: hay que usar uno de Vite',
      ],
      answer: 0,
      explanation:
        'Rolldown implementa la API de plugins de Rollup, y los plugins de Vite son una ampliación de esa API.',
      hints: [
        'Vuelve al paso 1.',
        '¿Qué empaquetador usa Vite 8?',
        'Mira peerDependencies (lección 34).',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Antes de optimizar, mide: el visualizador enseña qué ocupa cada módulo del JavaScript final.',
    liveDemo:
      'Instala el plugin, añádelo, construye y abre stats.html (en clase, en un proyecto real). Recorre el mapa de la visual: el polyfill y el ayudante de precarga de Vite pesan más que tu código.',
    commonMistake:
      'Importar visualizer sin llaves, buscar stats.html dentro de dist/ o subirlo al repositorio.',
    minutes: 15,
  },
  unlocks: 36,
}
