import { autoprefix } from '../../engine/css/css'
import type { Lesson } from '../../engine/types'
import { MENU_CSS, PHASE6_STYLE, POSTCSS_CONFIG } from '../shared/projects'

const MENU_RULE = MENU_CSS.trim().split('\n\n')[0]!

/**
 * Lección 15 · PostCSS y Autoprefixer
 *
 * Hechos usados (vite.dev/guide/features, Vite 8.4.1, 5 dic 2026):
 * - Vite aplica automáticamente la configuración de PostCSS (por ejemplo postcss.config.js)
 *   a todo el CSS importado. Autoprefixer no viene incluido: se instala como plugin.
 * - En el build, la minificación (Lightning CSS) ajusta los prefijos a build.cssTarget.
 * Salidas reales capturadas con Autoprefixer 10.7.1 (ver engine/css/prefixData.ts).
 */
export const lesson15: Lesson = {
  id: 15,
  phase: 6,
  title: 'PostCSS y Autoprefixer',
  track: 'core',
  objective:
    'Saber qué son los prefijos de navegador y hacer que Vite los añada solo con PostCSS y Autoprefixer.',
  steps: [
    {
      text: 'Tu menú tiene estilos nuevos en style.css: fondo translúcido con desenfoque (backdrop-filter) y texto que no se selecciona al hacer clic (user-select). Algunos navegadores solo entienden estas propiedades con un prefijo delante, como -webkit-user-select.',
    },
    {
      text: 'Escribir los prefijos a mano es pesado y fácil de olvidar. PostCSS es una herramienta que transforma CSS con plugins, y Vite ya la trae: si encuentra un postcss.config.js en la raíz del proyecto, lo aplica a todo tu CSS sin configurar nada más.',
    },
    {
      text: 'Autoprefixer es el plugin de PostCSS que añade los prefijos. Consulta la base de datos de caniuse y solo pone los que hacen falta. No viene con Vite: se instala con npm install -D autoprefixer.',
      visual: 'postcss-pipeline',
    },
    {
      text: 'Instálalo, crea postcss.config.js con «+ Archivo» y mira cómo cambia el CSS que recibe el navegador. Al construir, Vite 8 vuelve a ajustar los prefijos con Lightning CSS según build.cssTarget: lo verás en la lección 16.',
      visual: 'postcss-pipeline',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 14,
    patch: { add: { 'src/css/style.css': { kind: 'text', content: PHASE6_STYLE } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 15,
    run: [
      { type: 'command', input: 'npm install -D autoprefixer' },
      { type: 'write', path: 'postcss.config.js', content: POSTCSS_CONFIG },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Tu CSS', filename: 'src/css/style.css', content: MENU_RULE },
    right: {
      label: 'Con Autoprefixer',
      filename: 'src/css/style.css (npm run dev)',
      content: autoprefix(MENU_RULE, 'defaults'),
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'postcss.config.js',
    prompt:
      'Haz que Vite añada los prefijos al CSS: instala Autoprefixer y crea postcss.config.js en la raíz con Autoprefixer como plugin.',
    validator:
      'installed:autoprefixer && file-exists:postcss.config.js && contains:autoprefixer && dev-css-contains:-webkit-user-select',
    hints: [
      'Primero la terminal: npm install -D autoprefixer. La -D lo guarda como dependencia de desarrollo.',
      'postcss.config.js va en la raíz, junto a package.json. Créalo con «+ Archivo».',
      "Dentro: import autoprefixer from 'autoprefixer' y export default { plugins: [autoprefixer] }.",
    ],
    solution: {
      explanation:
        'Con Autoprefixer instalado y declarado en postcss.config.js, Vite pasa cada hoja por PostCSS: el navegador recibe -webkit-user-select y -moz-user-select además de user-select.',
      actions: [
        { type: 'command', input: 'npm install -D autoprefixer' },
        { type: 'write', path: 'postcss.config.js', content: POSTCSS_CONFIG },
      ],
    },
  },
  verification: [
    {
      question: '¿Dónde busca Vite la configuración de PostCSS?',
      options: [
        'En un archivo como postcss.config.js en la raíz del proyecto',
        'Solo dentro de index.html',
        'En node_modules/vite/',
      ],
      answer: 0,
      explanation:
        'Vite busca la configuración de PostCSS en la raíz y la aplica a todo el CSS importado. También se puede poner dentro de vite.config.js con css.postcss.',
      hints: [
        'Lo creaste con «+ Archivo».',
        'Está junto a package.json.',
        'Su nombre empieza por postcss.',
      ],
    },
    {
      question: '¿Qué hace Autoprefixer?',
      options: [
        'Minifica el CSS',
        'Añade los prefijos de navegador que hacen falta, según la base de datos de caniuse',
        'Convierte Sass en CSS',
      ],
      answer: 1,
      explanation: 'Solo pone prefijos, y solo los que necesitan los navegadores elegidos.',
      hints: ['Fíjate en la demostración.', '¿Qué líneas aparecen nuevas?', '-webkit-, -moz-…'],
    },
    {
      question: '¿Por qué se instala con -D?',
      options: [
        'Porque así ocupa menos',
        'Porque solo se usa para preparar el CSS mientras desarrollas y construyes: el navegador nunca lo descarga',
        'Porque es obligatorio para cualquier paquete',
      ],
      answer: 1,
      explanation:
        'Las devDependencies son herramientas de trabajo, como Vite. En package.json aparece dentro de "devDependencies".',
      hints: ['Mira package.json.', '¿Está también vite ahí?', 'D de development.'],
    },
  ],
  presenter: {
    keyIdea:
      'Vite ya trae PostCSS: basta con instalar Autoprefixer y declararlo en postcss.config.js para que el CSS lleve los prefijos necesarios.',
    liveDemo:
      'Enseña la visual con las tres casillas en blanco. Instala Autoprefixer, crea el archivo y señala las líneas -webkit- que aparecen. Abre package.json para ver la devDependency nueva.',
    commonMistake:
      'Crear postcss.config.js dentro de src/, o declararlo sin instalar el paquete (Vite da «Cannot find package autoprefixer»).',
    minutes: 10,
  },
  unlocks: 16,
}
