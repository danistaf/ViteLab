import type { Lesson } from '../../engine/types'

/**
 * Lección 34 · Plugins imprescindibles
 *
 * Hechos usados (documentación «Plugins» de Vite y de @vitejs/plugin-legacy, y un build real con
 * @vitejs/plugin-legacy 8.2.4 y Vite 8.4.1 sobre el proyecto de la lección 32, 7 dic 2026):
 * - npm install -D @vitejs/plugin-legacy: «added 141 packages».
 * - Con legacy(), «transforming…» aparece dos veces; dist/ añade index-legacy-….js (2,91 kB),
 *   contacto-legacy-….js (0,31 kB) y polyfills-legacy-….js (32,08 kB). El JS moderno pasa de
 *   3,34 kB a 3,58 kB y index.html de 0,88 a 2,23 kB.
 * - index.html enlaza los archivos legacy con <script nomodule>, que los navegadores modernos
 *   no descargan.
 * - rollup-plugin-visualizer 7.3.0 declara en peerDependencies rolldown 1.x y rollup 2.x a 4.x.
 */
export const lesson34: Lesson = {
  id: 34,
  phase: 10,
  title: 'Plugins imprescindibles',
  track: 'advanced',
  objective:
    'Conocer los plugins oficiales de Vite, saber qué hace @vitejs/plugin-legacy y qué cuesta, y elegir un plugin con criterio.',
  steps: [
    {
      text: 'Vite trae de serie lo que un proyecto como el tuyo necesita: HTML, CSS, JS, imágenes, variables de entorno. Un plugin solo hace falta para lo que Vite no hace. Tu proyecto ya usa tres: vite-imagetools, vite-plugin-image-optimizer y, en la fase 12, vite-plugin-html-inject para los includes.',
      visual: 'plugin-pipeline',
    },
    {
      text: 'El equipo de Vite mantiene unos pocos plugins oficiales, con nombres que empiezan por @vitejs/: los de React y Vue (para usar esos frameworks) y @vitejs/plugin-legacy. En un proyecto sin framework, el único que podrías necesitar es el último.',
    },
    {
      text: 'plugin-legacy es para navegadores antiguos que no entienden los módulos (type="module"). Vite construye dos veces: los archivos de siempre y otros -legacy, con polyfills. Mira en la visual el build real con legacy().',
      visual: 'legacy-build',
    },
    {
      text: 'El index.html enlaza los dos con <script nomodule>: un navegador moderno ignora esas etiquetas y no descarga los 32 kB de polyfills. Pero tu build tarda más, dist/ pesa más y el JS moderno crece un poco. Con tu browserslist (defaults, safari >= 15), todos los navegadores entienden módulos: no lo necesitas.',
      visual: 'legacy-build',
    },
    {
      text: 'Antes de instalar un plugin, comprueba: que resuelve algo que Vite no hace, que se actualiza (fecha de la última versión) y que es compatible con tu Vite. Esto último está en peerDependencies de su package.json: rollup-plugin-visualizer 7.3.0 pide rolldown 1.x o rollup 2.x a 4.x, y Vite 8 usa Rolldown.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 33, patch: {} },
  endState: { from: 'lesson-start', lesson: 34, run: [] },
  demo: { type: 'visual', visual: 'legacy-build' },
  challenge: {
    type: 'predict',
    prompt:
      'Con legacy() en vite.config.js, dist/ tiene index-….js (3,58 kB), index-legacy-….js (2,91 kB) y polyfills-legacy-….js (32,08 kB).',
    question: '¿Qué JavaScript descarga un Chrome actual al abrir la web?',
    options: [
      'Los tres archivos: Vite no sabe qué navegador lo pide',
      'Solo los dos -legacy, que funcionan en todos',
      'Solo index-….js: los -legacy van en <script nomodule> y un navegador moderno no los descarga',
    ],
    answer: 2,
    hints: [
      'Mira las etiquetas <script> del index.html en la visual.',
      '¿Qué hace un navegador que entiende módulos con nomodule?',
      'nomodule significa «solo si no entiendes módulos».',
    ],
    solution: {
      explanation:
        'Un navegador moderno ejecuta el <script type="module"> y se salta los nomodule. Solo los navegadores sin módulos descargan los polyfills: el coste para la mayoría es el build más lento y unos pocos bytes más en index.html y en el JS moderno.',
      actions: [],
    },
  },
  verification: [
    {
      question: '¿Cuándo hace falta un plugin en un proyecto de Vite?',
      options: [
        'Siempre: Vite no funciona sin plugins',
        'Cuando quieres algo que Vite no hace de serie, como los includes de HTML',
        'Solo para usar CSS',
      ],
      answer: 1,
      explanation:
        'Vite ya procesa HTML, CSS, JS e imágenes. Un plugin añade lo que falta: includes, optimizar imágenes, informes del bundle…',
      hints: [
        'Vuelve al paso 1.',
        '¿Qué hacía falta para los includes?',
        'Vite trae mucho de serie.',
      ],
    },
    {
      question: '¿Para qué sirve @vitejs/plugin-legacy?',
      options: [
        'Para que la web funcione en navegadores antiguos que no entienden módulos',
        'Para que el build sea más rápido',
        'Para usar React',
      ],
      answer: 0,
      explanation:
        'Genera una segunda versión del JS, con polyfills, que solo descargan los navegadores sin módulos.',
      hints: ['Mira la visual.', 'legacy significa «antiguo».', '¿Quién descarga los -legacy?'],
    },
    {
      question: '¿Dónde compruebas si un plugin es compatible con tu versión de Vite?',
      options: [
        'En el README, siempre',
        'En vite.config.js',
        'En peerDependencies del package.json del plugin',
      ],
      answer: 2,
      explanation:
        'peerDependencies dice con qué versiones de vite, rollup o rolldown funciona. npm avisa si no encaja.',
      hints: ['Vuelve al paso 5.', 'Es un archivo del plugin.', 'Busca «peer».'],
    },
  ],
  presenter: {
    keyIdea:
      'Pocos plugins y bien elegidos: cada uno añade trabajo al build y dependencias que mantener.',
    liveDemo:
      'Compara en la visual el build con y sin legacy(): cuenta los archivos nuevos y enseña los <script nomodule>. Pregunta al grupo qué descarga su navegador.',
    commonMistake:
      'Instalar plugin-legacy «por si acaso» sin mirar el browserslist, o pensar que todos los usuarios descargan los 32 kB de polyfills.',
    minutes: 15,
  },
  unlocks: 35,
}
