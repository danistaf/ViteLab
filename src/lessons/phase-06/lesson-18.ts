import { lightningMinify } from '../../engine/css/css'
import type { Lesson } from '../../engine/types'
import { PHASE6_STYLE } from '../shared/projects'

/**
 * Lección 18 · Minificación de CSS
 *
 * Hechos usados (vite.dev/config/build-options, Vite 8.4.1, 5 dic 2026):
 * - build.cssMinify es 'lightningcss' por defecto; 'esbuild' o false son las alternativas.
 * La minificación simulada reproduce carácter a carácter builds reales (engine/css/css.test.ts).
 *
 * Parte del final de la lección 16: la 17 (Sass) es opcional.
 */
export const lesson18: Lesson = {
  id: 18,
  phase: 6,
  title: 'Minificación de CSS',
  track: 'core',
  objective:
    'Ver qué hace la minificación de CSS del build, cuánto reduce el tamaño y cómo se controla.',
  steps: [
    {
      text: 'Al construir, Vite minifica el CSS: lo reescribe ocupando menos bytes sin cambiar cómo se ve la página. En Vite 8 lo hace Lightning CSS (build.cssMinify vale "lightningcss" por defecto).',
      visual: 'css-minify',
    },
    {
      text: 'La lista de la visual sale de tu propia hoja: quita espacios y comentarios, acorta decimales y colores, ajusta prefijos y reordena algunas declaraciones. Todo con el mismo significado.',
      visual: 'css-minify',
    },
    {
      text: 'Además, el servidor suele comprimir los archivos con gzip al enviarlos. Por eso npm run build muestra dos tamaños: el del archivo y el comprimido.',
    },
    {
      text: 'Para inspeccionar el CSS del build sin minificar existe build: { cssMinify: false } en vite.config.js. Úsalo solo para investigar: en producción conviene minificar.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 16 },
  endState: {
    from: 'lesson-start',
    lesson: 18,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Tu CSS', filename: 'src/css/style.css', content: PHASE6_STYLE },
    right: {
      label: 'Minificado',
      filename: 'dist/assets/index-….css',
      content: lightningMinify(PHASE6_STYLE),
    },
    control: 'slider',
    highlight: ['size'],
  },
  challenge: {
    type: 'predict',
    prompt: 'Antes de construir, predice qué hará la minificación con un valor de tu CSS.',
    question:
      'El menú tiene background: rgb(255 255 255 / 0.15). ¿Cómo aparece en dist/assets/index-….css después de npm run build?',
    options: ['background:rgb(255 255 255 / 0.15)', 'background:#ffffff26', 'background:white'],
    answer: 1,
    hints: [
      'La minificación busca la forma más corta con el mismo significado.',
      'Un color con transparencia también se puede escribir en hexadecimal con 8 cifras.',
      'Las dos últimas cifras son la opacidad: 0.15 × 255 ≈ 38, que en hexadecimal es 26.',
    ],
    solution: {
      explanation:
        '#ffffff26 es el mismo blanco con un 15 % de opacidad, en 9 caracteres en lugar de 24. «white» sería opaco. Se ha ejecutado npm run build: compruébalo en dist/assets/.',
      actions: [{ type: 'command', input: 'npm run build' }],
    },
  },
  verification: [
    {
      question: '¿Qué herramienta minifica el CSS en el build de Vite 8 por defecto?',
      options: ['Autoprefixer', 'Lightning CSS', 'Sass'],
      answer: 1,
      explanation:
        'build.cssMinify vale "lightningcss" por defecto. También se puede elegir esbuild o desactivarla.',
      hints: ['Vuelve al paso 1.', 'No es un plugin de PostCSS.', 'Su nombre lleva CSS.'],
    },
    {
      question: '¿Cambia el aspecto de la página al minificar?',
      options: [
        'Sí, un poco',
        'No: cambia la forma de escribirlo, no el resultado',
        'Solo en Safari',
      ],
      answer: 1,
      explanation: 'Cada cambio mantiene el significado: .5rem es lo mismo que 0.5rem.',
      hints: [
        'Revisa la lista de la visual.',
        '¿0.5rem y .5rem son iguales?',
        'Piensa en el reto.',
      ],
    },
    {
      question: '¿Qué opción de vite.config.js desactiva la minificación del CSS?',
      options: ['build: { cssMinify: false }', 'base: false', 'css: { postcss: false }'],
      answer: 0,
      explanation: 'build.cssMinify controla la minificación del CSS en el build.',
      hints: ['Vuelve al paso 4.', 'Está dentro de build.', 'Minify significa minificar.'],
    },
  ],
  presenter: {
    keyIdea:
      'El build minifica el CSS con Lightning CSS: menos bytes, mismo resultado. Además el servidor comprime con gzip.',
    liveDemo:
      'Recorre las barras de tamaño y la lista de cambios de la visual. Después ejecuta npm run build y abre el CSS de dist/assets/ para buscar #ffffff26.',
    commonMistake:
      'Pensar que el CSS minificado es otro estilo, o dejar cssMinify: false en producción.',
    minutes: 8,
  },
  unlocks: 19,
}
