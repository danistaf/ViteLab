import { MAIN_JS_L20, UTILIDADES_JS } from '../../content/courseJs'
import { devEnvPrelude } from '../../engine/js/bundle'
import type { Lesson } from '../../engine/types'

export const L20_IMPORT = "import { saludar, anioActual } from './utilidades.js'\n"

/** main.js al empezar: usa saludar y anioActual, pero todavía no los importa */
export const MAIN_JS_L20_START = MAIN_JS_L20.replace(L20_IMPORT, '')

/** Lo que entrega npm run dev al pedir main.js (Vite 8.4.1 real, sin el mapa de código final) */
export const MAIN_JS_L20_DEV =
  devEnvPrelude('/mi-web/') +
  MAIN_JS_L20.replace("import '../css/style.css'", 'import "/mi-web/src/css/style.css"').replace(
    "from './utilidades.js'",
    'from "/mi-web/src/js/utilidades.js"',
  )

/**
 * Lección 20 · Módulos ES, import.meta.env e import.meta.url
 *
 * Hechos usados (vite.dev/guide/env-and-mode, Vite 8.4.1, comprobado con un proyecto real
 * el 6 dic 2026):
 * - En dev, Vite añade al módulo: import.meta.env = {"BASE_URL": …, "DEV": true,
 *   "MODE": "development", "PROD": false, "SSR": false}; y reescribe los import a rutas
 *   absolutas con la base.
 * - En el build sustituye cada import.meta.env.X por su valor y elimina el bloque
 *   if (import.meta.env.DEV) { … }.
 */
export const lesson20: Lesson = {
  id: 20,
  phase: 7,
  title: 'Módulos ES, import.meta.env e import.meta.url',
  track: 'core',
  objective:
    'Repartir el código en módulos con export e import y saber qué valores da import.meta.env en desarrollo y en el build.',
  steps: [
    {
      text: 'Un módulo ES es un archivo de JavaScript con su propio ámbito: lo que declara no se ve fuera salvo que lo exporte con export. Otro módulo lo usa con import { nombre } from \'./archivo.js\'.',
      visual: 'es-modules',
    },
    {
      text: 'Tu proyecto tiene un módulo nuevo, src/js/utilidades.js, con tres funciones exportadas. main.js ya llama a saludar() y anioActual(), pero no las importa: en el navegador daría el error «saludar is not defined».',
      visual: 'es-modules',
    },
    {
      text: 'En desarrollo, el navegador pide cada módulo por separado (main.js, después utilidades.js). Vite reescribe las rutas de los import para que el navegador las encuentre.',
    },
    {
      text: 'import.meta.env es un objeto que Vite rellena: MODE vale "development" con npm run dev y "production" en el build; DEV y PROD son true o false; BASE_URL es la base de vite.config.js. Cambia entre dev y build en la visual.',
      visual: 'import-meta-env',
    },
    {
      text: 'import.meta.url es la dirección del propio módulo. En la fase 8 la usarás con new URL(\'./imagen.png\', import.meta.url) para localizar archivos junto al código.',
      visual: 'import-meta-env',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 19,
    patch: {
      add: {
        'src/js/utilidades.js': { kind: 'text', content: UTILIDADES_JS },
        'src/js/main.js': { kind: 'text', content: MAIN_JS_L20_START },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 20,
    run: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L20 }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Tu main.js', filename: 'src/js/main.js', content: MAIN_JS_L20 },
    right: {
      label: 'Lo que entrega npm run dev',
      filename: '/mi-web/src/js/main.js',
      content: MAIN_JS_L20_DEV,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'main.js usa saludar() y anioActual(), que viven en src/js/utilidades.js. Añade debajo del import del CSS la línea que las importa.',
    validator:
      'matches:import\\s*\\{[^}]*\\bsaludar\\b[^}]*\\}\\s*from\\s*[\'"]\\./utilidades\\.js[\'"] && matches:import\\s*\\{[^}]*\\banioActual\\b[^}]*\\}\\s*from\\s*[\'"]\\./utilidades\\.js[\'"] && reachable:src/js/utilidades.js',
    hints: [
      'La sintaxis es import { nombre1, nombre2 } from \'ruta\'.',
      "La ruta empieza por ./ porque es relativa a main.js: './utilidades.js'.",
      "import { saludar, anioActual } from './utilidades.js'",
    ],
    solution: {
      explanation:
        'Con esa línea, main.js puede usar las dos funciones exportadas. formatearPrecio también está exportada, pero main.js no la necesita, así que no hace falta importarla.',
      actions: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L20 }],
    },
  },
  verification: [
    {
      question: '¿Qué hace falta para usar en main.js una función de utilidades.js?',
      options: [
        'Exportarla en utilidades.js e importarla en main.js',
        'Nada: todos los archivos comparten las variables',
        'Copiar la función en main.js',
      ],
      answer: 0,
      explanation:
        'Cada módulo tiene su propio ámbito. export la hace visible e import la trae al módulo que la usa.',
      hints: ['Vuelve al paso 1.', 'Son dos palabras clave.', 'Una en cada archivo.'],
    },
    {
      question: '¿Cuánto vale import.meta.env.MODE en el código de dist/ después de npm run build?',
      options: ['"development"', '"production"', 'undefined'],
      answer: 1,
      explanation:
        'El build sustituye import.meta.env.MODE por "production". Con npm run dev vale "development".',
      hints: ['Vuelve al paso 4.', 'Prueba la visual en modo build.', 'dist/ es para producción.'],
    },
    {
      question: 'main.js tiene if (import.meta.env.DEV) { console.log(…) }. ¿Qué pasa con ese bloque al construir?',
      options: [
        'Se queda y muestra el mensaje en producción',
        'Desaparece: DEV vale false en el build y ese código nunca se ejecutaría',
        'Hace fallar el build',
      ],
      answer: 1,
      explanation:
        'Vite cambia DEV por false y el minificador quita el bloque que nunca se ejecutaría. Lo verás en la lección 21.',
      hints: ['¿Cuánto vale DEV en el build?', 'Vuelve al paso 4.', 'if (false) { … } no hace nada.'],
    },
  ],
  presenter: {
    keyIdea:
      'Un archivo, un módulo: export para ofrecer, import para usar. import.meta.env cambia entre dev y build.',
    liveDemo:
      'Arranca npm run dev y enseña que el saludo no aparece. Añade el import, y la vista previa muestra «Hola, visitante» y el pie con el año y «development». Cambia la visual de env a build.',
    commonMistake:
      "Olvidar el ./ en la ruta: from 'utilidades' hace que Vite busque un paquete en node_modules y falle.",
    minutes: 12,
  },
  unlocks: 21,
}
