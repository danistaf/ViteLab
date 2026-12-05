import { ASSETS_INLINE_LIMIT } from '../../engine/simulator/build'
import type { Lesson } from '../../engine/types'
import { builtCss, courseStyleCss } from '../shared/projects'

/** CSS del proyecto al empezar la lección (el color de acento cambió en la lección 6) */
const SOURCE_CSS = courseStyleCss('#c2410c')
const BUILT_CSS = builtCss(SOURCE_CSS)

/**
 * Lección 7 · El proceso de build (demo estrella: archivos con hash)
 *
 * Hechos usados (build real de la plantilla, 5 dic 2026):
 * - vite build escribe dist/index.html y dist/assets/ con nombres nombre-hash.ext
 *   (por ejemplo index-CsUDhMuy.css).
 * - El hash depende del contenido: si no cambia, el nombre tampoco.
 * - public/ se copia a la raíz de dist/ sin hash.
 * - Recursos de menos de 4 KiB se incrustan.
 */
export const lesson07: Lesson = {
  id: 7,
  phase: 3,
  title: 'El proceso de build',
  track: 'core',
  objective:
    'Generar con npm run build la versión de producción en dist/ y entender por qué sus archivos llevan un hash en el nombre.',
  steps: [
    {
      text: 'npm run build ejecuta vite build: empieza por index.html, sigue sus imports y genera en dist/ la versión para publicar. Ahora sí une los módulos y los minifica.',
    },
    {
      text: 'En dist/assets/ los archivos llevan un hash en el nombre, con el formato nombre-hash.ext: por ejemplo index-CsUDhMuy.css. Ese hash se calcula a partir del contenido del archivo.',
      visual: 'hash-playground',
    },
    {
      text: 'Pulsa «Hacer build» dos veces sin tocar nada: el nombre se repite y el navegador usa su caché. Cambia un color y repite: nombre nuevo, así que descarga la versión nueva.',
      visual: 'hash-playground',
    },
    {
      text: `En tu proyecto, el logo pesa más de ${ASSETS_INLINE_LIMIT / 1024} KiB y va a dist/assets/ con hash. favicon.svg está en public/ y se copia a dist/ con su nombre. Ejecuta el build y explora dist/ en el árbol.`,
    },
  ],
  startState: { from: 'lesson-end', lesson: 6 },
  endState: {
    from: 'lesson-start',
    lesson: 7,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Código fuente', filename: 'src/css/style.css', content: SOURCE_CSS },
    right: { label: 'Tras el build', filename: BUILT_CSS.filename, content: BUILT_CSS.content },
    control: 'slider',
    highlight: ['filename', 'size'],
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Genera la versión de producción del proyecto. Después busca en dist/assets/ el CSS y el logo con hash y comprueba que favicon.svg conserva su nombre.',
    expected: ['npm run build'],
    hints: [
      'Los scripts de package.json se lanzan con npm run.',
      'El script que genera dist/ se llama build.',
      'Escribe npm run build. Si el servidor de desarrollo sigue en marcha, páralo antes con q.',
    ],
    solution: {
      explanation:
        'npm run build lanza vite build. Recorre el proyecto desde index.html y escribe en dist/ el HTML, el CSS y el JS minificados con hash, el logo con hash y una copia de public/.',
      actions: [{ type: 'command', input: 'npm run build' }],
    },
  },
  verification: [
    {
      question:
        'Cambias un color en style.css y vuelves a hacer build. ¿Qué pasa con el nombre del CSS en dist/assets/?',
      options: [
        'Cambia el hash, así el navegador sabe que debe descargar la versión nueva',
        'Se queda igual que antes',
        'El CSS desaparece de dist/',
      ],
      answer: 0,
      explanation:
        'El hash sale del contenido. Un contenido nuevo da un nombre nuevo, y el navegador no puede confundirlo con la copia que tenía en caché.',
      hints: [
        'Repite el experimento del paso 3.',
        '¿De qué depende el hash?',
        'Si el contenido cambia, ¿puede seguir igual el nombre?',
      ],
    },
    {
      question: '¿Qué carpeta subes al servidor para publicar tu web?',
      options: ['src/', 'node_modules/', 'dist/'],
      answer: 2,
      explanation:
        'dist/ contiene la web lista para producción. src/ es el código fuente y node_modules/ son herramientas de desarrollo.',
      hints: [
        'Es la carpeta que acaba de crear el build.',
        'node_modules/ ni siquiera se sube a Git.',
        'La que tiene archivos con hash.',
      ],
    },
    {
      question: '¿Cómo aparece public/favicon.svg en dist/?',
      options: [
        'Como dist/assets/favicon-hash.svg',
        'Como dist/favicon.svg, sin cambios',
        'No aparece: el build no copia public/',
      ],
      answer: 1,
      explanation:
        'public/ se copia tal cual a la raíz de dist/, sin hash. Por eso es el sitio de los archivos que deben conservar su nombre.',
      hints: [
        'Busca favicon.svg en el árbol después del build.',
        'Recuerda la lección 4: public/ no pasa por Vite.',
        'Sin hash y en la raíz de dist/.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'El build genera dist/, la carpeta que se publica. El hash del nombre depende del contenido: si no cambia, el navegador reutiliza su caché; si cambia, descarga lo nuevo.',
    liveDemo:
      'Haz build dos veces en el experimento sin cambiar nada y luego cambia un color. En el proyecto, ejecuta npm run build y abre dist/: el CSS con hash, el logo con hash y favicon.svg con su nombre.',
    commonMistake:
      'Editar archivos dentro de dist/ (se pierden en el siguiente build) o escribir el formato como nombre.hash.ext en lugar de nombre-hash.ext.',
    minutes: 10,
  },
  unlocks: 8,
}
