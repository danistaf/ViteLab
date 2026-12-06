import { JS_BUILDS, L20_UNMINIFIED } from '../../content/jsBuilds'
import type { Lesson } from '../../engine/types'

/**
 * Lección 21 · Minificación automática de JS
 *
 * Hechos usados (vite.dev/config/build-options y guía de migración a Vite 8, 6 dic 2026):
 * - build.minify vale 'oxc' por defecto en el build del cliente; false la desactiva.
 *   'esbuild' sigue existiendo pero está obsoleto; 'terser' exige instalar terser.
 * - Ambos fragmentos (minificado y con build.minify: false) son builds reales de Vite 8.4.1
 *   del proyecto al final de la lección 20.
 */
export const lesson21: Lesson = {
  id: 21,
  phase: 7,
  title: 'Minificación automática de JS',
  track: 'core',
  objective:
    'Ver qué hace el build con el JavaScript: lo une en un archivo, lo minifica y sustituye import.meta.env.',
  steps: [
    {
      text: 'npm run build une main.js y utilidades.js en un solo archivo, dist/assets/index-….js, y lo minifica: lo reescribe en menos bytes sin cambiar lo que hace. En Vite 8 lo hace Oxc (build.minify vale "oxc").',
      visual: 'js-minify',
    },
    {
      text: 'Mira la lista de la visual: quita comentarios y espacios, cambia los nombres internos por letras (saludar pasa a ser e) y sustituye import.meta.env.MODE por "production".',
      visual: 'js-minify',
    },
    {
      text: 'El bloque if (import.meta.env.DEV) { … } desaparece: en el build DEV vale false, así que ese código nunca se ejecutaría. Es una forma de dejar mensajes de depuración que no llegan a producción.',
    },
    {
      text: 'Al principio del archivo hay un fragmento que no escribiste: el polyfill de modulepreload, que Vite añade para navegadores que no saben precargar módulos.',
    },
    {
      text: 'Para estudiar el resultado sin minificar existe build: { minify: false } en vite.config.js. La demostración compara los dos builds reales de tu proyecto.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 20 },
  endState: {
    from: 'lesson-start',
    lesson: 21,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'build.minify: false',
      filename: 'dist/assets/index-….js',
      content: L20_UNMINIFIED,
    },
    right: {
      label: 'Minificado (por defecto)',
      filename: 'dist/assets/index-….js',
      content: JS_BUILDS[1]!.chunks[0]!.content,
    },
    control: 'slider',
    highlight: ['size'],
  },
  challenge: {
    type: 'predict',
    prompt: 'Antes de construir, predice qué hará el build con una línea de tu main.js.',
    question:
      'El pie se escribe con `© ${anioActual()} Mi web · ${import.meta.env.MODE}`. ¿Cómo aparece ese texto en dist/assets/index-….js?',
    options: [
      '`© ${t()} Mi web · ${import.meta.env.MODE}`',
      '`© ${t()} Mi web · production`',
      '`© ${anioActual()} Mi web · development`',
    ],
    answer: 1,
    hints: [
      'En el build, import.meta.env.MODE se sustituye por su valor.',
      'El build es para producción.',
      'Los nombres internos de las funciones se acortan.',
    ],
    solution: {
      explanation:
        'Vite sustituye import.meta.env.MODE por "production" y el minificador lo mete dentro del texto. anioActual pasa a llamarse t. Se ha ejecutado npm run build: abre dist/assets/ para verlo.',
      actions: [{ type: 'command', input: 'npm run build' }],
    },
  },
  verification: [
    {
      question: '¿Qué minificador usa Vite 8 por defecto para el JavaScript?',
      options: ['Terser', 'Oxc', 'Lightning CSS'],
      answer: 1,
      explanation:
        'build.minify vale "oxc". Lightning CSS minifica el CSS y Terser es una alternativa que hay que instalar.',
      hints: ['Vuelve al paso 1.', 'Lightning CSS es para CSS.', 'Es un nombre de tres letras.'],
    },
    {
      question: 'Después de minificar, ¿la página hace lo mismo que antes?',
      options: [
        'Sí: el código ocupa menos pero se comporta igual',
        'No: se pierden las funciones que tienen nombres largos',
        'Solo si el navegador es moderno',
      ],
      answer: 0,
      explanation:
        'Minificar cambia la forma, no el resultado. Los nombres internos cambian, pero las llamadas también.',
      hints: [
        'Piensa en el objetivo de minificar.',
        'saludar pasa a ser e en todas partes.',
        'Vuelve al paso 2.',
      ],
    },
    {
      question: '¿Por qué hay código al principio de index-….js que no está en tu proyecto?',
      options: [
        'Es un error del build',
        'Es el polyfill de modulepreload que añade Vite',
        'Es código de React',
      ],
      answer: 1,
      explanation:
        'Vite añade ese polyfill al fragmento de entrada para precargar módulos en navegadores que no saben hacerlo.',
      hints: ['Vuelve al paso 4.', 'Lo añade Vite.', 'Tiene que ver con precargar módulos.'],
    },
  ],
  presenter: {
    keyIdea:
      'El build une, minifica y sustituye import.meta.env: menos bytes y el mismo comportamiento.',
    liveDemo:
      'Mueve el deslizador de la demo entre minify: false y el resultado minificado. Ejecuta npm run build y abre el index-….js de dist/ en el panel Proyecto.',
    commonMistake:
      'Pensar que minificar protege el código: solo lo hace más pequeño, cualquiera puede leerlo.',
    minutes: 10,
  },
  unlocks: 22,
}
