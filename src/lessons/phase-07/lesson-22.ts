import { MAIN_JS_L22, UTILIDADES_JS } from '../../content/courseJs'
import { JS_BUILDS } from '../../content/jsBuilds'
import { MODULEPRELOAD_POLYFILL } from '../../engine/js/bundle'
import type { Lesson } from '../../engine/types'

/** Tu código en el fragmento de entrada, sin el polyfill de Vite */
const OWN_CODE = JS_BUILDS[2]!.chunks[0]!.content.slice(MODULEPRELOAD_POLYFILL.length)

/**
 * Lección 22 · Eliminación de código muerto (tree shaking)
 *
 * Hechos usados (builds reales de Vite 8.4.1 el 6 dic 2026):
 * - main.js importa saludar, anioActual y formatearPrecio y usa las dos primeras:
 *   formatearPrecio no aparece en dist/.
 * - Con formatearPrecio en el import o sin ella, el archivo de dist/ es idéntico byte a byte
 *   (mismo contenido, mismo hash).
 * - Las 8 combinaciones del laboratorio son builds reales.
 */
export const lesson22: Lesson = {
  id: 22,
  phase: 7,
  title: 'Eliminación de código muerto',
  track: 'core',
  objective:
    'Entender el tree shaking: el build solo incluye el código que la página usa de verdad.',
  steps: [
    {
      text: 'Tu main.js importa ahora las tres funciones de utilidades.js, pero solo usa saludar y anioActual. ¿Llega formatearPrecio al navegador?',
      visual: 'tree-shaking',
    },
    {
      text: 'No. Al construir, Rolldown (el empaquetador de Vite 8) sigue los import y export y deja fuera lo que nadie usa. Se llama tree shaking: sacudir el árbol para que caigan las hojas secas.',
      visual: 'tree-shaking',
    },
    {
      text: 'Prueba el laboratorio: marca y desmarca funciones. Cada combinación es un build real. Lo que no se usa no ocupa ni un byte.',
      visual: 'tree-shaking',
    },
    {
      text: 'Lo mismo pasa con el bloque if (import.meta.env.DEV) de la lección 20: es código muerto en producción y desaparece.',
    },
    {
      text: 'El tree shaking funciona con import y export. Una librería que solo ofrece un objeto con todo dentro, o código con efectos al cargarse, impide quitar partes.',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 21,
    patch: { add: { 'src/js/main.js': { kind: 'text', content: MAIN_JS_L22 } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 22,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: { label: 'utilidades.js', filename: 'src/js/utilidades.js', content: UTILIDADES_JS },
    right: {
      label: 'Lo que llega a dist/',
      filename: 'dist/assets/index-….js (sin el polyfill)',
      content: OWN_CODE,
    },
    control: 'toggle',
    highlight: ['size'],
  },
  challenge: {
    type: 'predict',
    prompt: 'Predice qué pasa si limpias el import que sobra.',
    question:
      'Quitas formatearPrecio del import de main.js y vuelves a ejecutar npm run build. ¿Qué pasa con dist/assets/index-….js?',
    options: [
      'Pesa menos, porque ya no se importa formatearPrecio',
      'Es idéntico: mismo contenido y mismo nombre con hash',
      'Pesa más, porque cambia el código',
    ],
    answer: 1,
    hints: [
      '¿Estaba formatearPrecio en dist/ antes de quitarla?',
      'El tree shaking ya la había dejado fuera.',
      'Si el contenido no cambia, el hash tampoco.',
    ],
    solution: {
      explanation:
        'formatearPrecio ya no estaba en dist/: el tree shaking la quitó. Por eso el build es idéntico byte a byte, con el mismo hash. Aun así, conviene borrar los import que sobran: el código se lee mejor. Se ha ejecutado npm run build.',
      actions: [{ type: 'command', input: 'npm run build' }],
    },
  },
  verification: [
    {
      question: 'utilidades.js exporta tres funciones y main.js usa una. ¿Cuántas llegan a dist/?',
      options: ['Las tres', 'Una', 'Ninguna'],
      answer: 1,
      explanation: 'Solo llega la que se usa. Las otras dos son código muerto para esta página.',
      hints: ['Vuelve al laboratorio.', 'Marca una sola casilla.', 'Lo que no se usa no viaja.'],
    },
    {
      question: '¿Qué necesita el tree shaking para funcionar bien?',
      options: [
        'Módulos con import y export',
        'Un archivo gigante con todo el código',
        'Comentarios en cada función',
      ],
      answer: 0,
      explanation:
        'El empaquetador sigue los import y export para saber qué se usa. Sin ellos no puede decidir qué quitar.',
      hints: ['Vuelve al paso 5.', 'Es lo que aprendiste en la lección 20.', 'export e import.'],
    },
    {
      question: '¿Qué nombre recibe la eliminación de código que no se usa?',
      options: ['Minificación', 'Tree shaking', 'Hot Module Replacement'],
      answer: 1,
      explanation:
        'Minificar acorta el código que queda; el tree shaking quita el que sobra. Vite hace las dos cosas.',
      hints: ['Vuelve al paso 2.', 'Sacudir el árbol.', 'Está en inglés.'],
    },
  ],
  presenter: {
    keyIdea:
      'Exportar no cuesta nada: al build solo llega lo que la página usa (tree shaking).',
    liveDemo:
      'En el laboratorio, desmarca saludar y enseña cómo desaparece su código y bajan los bytes. Marca las tres y compara.',
    commonMistake:
      'Creer que importar algo lo mete en el build. Lo que decide es si se usa, no si se importa.',
    minutes: 10,
  },
  unlocks: 23,
}
