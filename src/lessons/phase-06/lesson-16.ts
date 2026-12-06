import { autoprefix } from '../../engine/css/css'
import { queryRules } from '../../engine/css/prefixData'
import type { Lesson } from '../../engine/types'
import { MENU_CSS, coursePackageJson } from '../shared/projects'

const MENU_RULE = MENU_CSS.trim().split('\n\n')[0]!
const AUTOPREFIXER = { autoprefixer: '^10.7.1' }

/**
 * Lección 16 · Browserslist (sandbox limitado)
 *
 * Hechos usados (5 dic 2026):
 * - Autoprefixer elige los navegadores con Browserslist: "browserslist" en package.json o
 *   .browserslistrc; sin configurar usa «defaults» (34 navegadores con Browserslist 4.29.6).
 * - El build de Vite 8 minifica con Lightning CSS, que ajusta los prefijos a build.cssTarget
 *   ('baseline-widely-available': Chrome 111, Edge 111, Firefox 114, Safari 16.4, iOS 16.4)
 *   y no lee Browserslist (vite.dev/config/build-options; comprobado con builds reales).
 */
export const lesson16: Lesson = {
  id: 16,
  phase: 6,
  title: 'Browserslist',
  track: 'core',
  objective:
    'Elegir para qué navegadores se prepara el CSS con Browserslist y entender qué decide build.cssTarget en el build.',
  steps: [
    {
      text: 'Autoprefixer no pone prefijos a ciegas: los elige para una lista de navegadores. Esa lista la describe Browserslist con una consulta. Si no escribes ninguna, usa «defaults», que hoy son 34 navegadores.',
      visual: 'browserslist-sandbox',
    },
    {
      text: 'Prueba consultas en el sandbox. Con «ie 11» aparece -ms-; con «chrome >= 120» desaparecen todos los prefijos; con «safari >= 15» aparece -webkit-backdrop-filter, porque Safari no entiende backdrop-filter sin prefijo hasta la versión 18.',
      visual: 'browserslist-sandbox',
    },
    {
      text: 'Ojo con el build: Vite 8 minifica con Lightning CSS, que vuelve a ajustar los prefijos según build.cssTarget (por defecto Chrome 111, Edge 111, Firefox 114 y Safari 16.4) y no lee Browserslist. Cambia build.cssTarget en el sandbox y compara.',
      visual: 'browserslist-sandbox',
    },
    {
      text: 'La consulta se escribe en package.json, en una clave "browserslist" con una lista, o en un archivo .browserslistrc. Varias consultas separadas por comas se suman.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 15 },
  endState: {
    from: 'lesson-start',
    lesson: 16,
    run: [
      {
        type: 'write',
        path: 'package.json',
        content: coursePackageJson(AUTOPREFIXER, ['defaults', 'safari >= 15']),
      },
    ],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'defaults',
      filename: 'npm run dev',
      content: autoprefix(MENU_RULE, queryRules('defaults')!),
    },
    right: {
      label: 'defaults, safari >= 15',
      filename: 'npm run dev',
      content: autoprefix(MENU_RULE, queryRules('defaults, safari >= 15')!),
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'package.json',
    prompt:
      'En el aula hay iPads con Safari 15. Añade a package.json una consulta de Browserslist que mantenga los navegadores por defecto y sume Safari 15 o posterior.',
    validator: 'browserslist:defaults, safari >= 15 && dev-css-contains:-webkit-backdrop-filter',
    hints: [
      'Se escribe en package.json, en una clave nueva llamada "browserslist".',
      'Su valor es una lista con dos consultas: la de por defecto y la de Safari.',
      'Añade después de "devDependencies": , "browserslist": ["defaults", "safari >= 15"]. Cuidado con las comas del JSON.',
    ],
    solution: {
      explanation:
        'Con "browserslist": ["defaults", "safari >= 15"], Autoprefixer prepara el CSS para 67 navegadores y añade -webkit-backdrop-filter, que Safari 15 necesita.',
      actions: [
        {
          type: 'write',
          path: 'package.json',
          content: coursePackageJson(AUTOPREFIXER, ['defaults', 'safari >= 15']),
        },
      ],
    },
  },
  verification: [
    {
      question: 'Si no configuras Browserslist, ¿para qué navegadores pone prefijos Autoprefixer?',
      options: ['Para ninguno', 'Para los de la consulta «defaults»', 'Para todos los que existen'],
      answer: 1,
      explanation:
        '«defaults» es la consulta por defecto: navegadores con uso relevante y todavía mantenidos.',
      hints: ['Vuelve al paso 1.', 'Es la primera opción del sandbox.', 'Su nombre lo dice.'],
    },
    {
      question:
        'Pones "browserslist": ["ie 11"] y haces npm run build. ¿Qué pasa con los prefijos de dist/?',
      options: [
        'Aparecen los -ms- de Internet Explorer',
        'Nada: el build ajusta los prefijos a build.cssTarget, no a Browserslist',
        'El build falla',
      ],
      answer: 1,
      explanation:
        'Lightning CSS minifica para build.cssTarget y quita o añade prefijos según esos navegadores. Browserslist afecta a lo que hace Autoprefixer.',
      hints: [
        'Vuelve al paso 3.',
        'Compara las dos partes del sandbox.',
        '¿Qué lee Lightning CSS?',
      ],
    },
    {
      question: '¿Dónde se puede escribir la consulta de Browserslist?',
      options: [
        'En index.html',
        'Solo en vite.config.js',
        'En package.json ("browserslist") o en un archivo .browserslistrc',
      ],
      answer: 2,
      explanation:
        'Browserslist la busca en esos dos sitios. La comparten Autoprefixer y otras herramientas.',
      hints: [
        'Lo hiciste en el reto.',
        'Uno de los sitios es un JSON.',
        'El otro empieza por punto.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Browserslist decide los prefijos de Autoprefixer. En Vite 8 el build los vuelve a ajustar con build.cssTarget, así que en dist/ manda build.cssTarget.',
    liveDemo:
      'Recorre las consultas del sandbox (ie 11, chrome >= 120, safari >= 15) y luego cambia build.cssTarget para enseñar que el build no sigue a Browserslist. Termina con el reto en package.json.',
    commonMistake:
      'Romper el JSON de package.json con una coma de más o de menos, o esperar que Browserslist cambie los prefijos de dist/.',
    minutes: 12,
  },
  unlocks: 17,
}
