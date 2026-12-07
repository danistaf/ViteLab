import type { Lesson } from '../../engine/types'

/**
 * Lección 36 · Analizar el peso
 *
 * Hechos usados (builds reales con Vite 8.4.1, rollup-plugin-visualizer 7.3.0 en raw-data y
 * lodash / lodash-es 4.18.1, 7 dic 2026, sobre el proyecto de la lección 32 con debounce en
 * main.js; datos en src/content/pluginFiles.ts):
 * - Sin lodash: index-….js 3,34 kB (gzip 1,63 kB), «✓ 10 modules transformed.».
 * - import debounce from 'lodash': 74,13 kB (gzip 27,27 kB), 11 módulos; lodash.js entero
 *   (181 486 bytes antes de minificar).
 * - import { debounce } from 'lodash-es': 5,65 kB (gzip 2,63 kB), «✓ 650 modules transformed.»,
 *   y solo 14 módulos de lodash-es llegan al archivo (5 785 bytes).
 */
export const lesson36: Lesson = {
  id: 36,
  phase: 10,
  title: 'Analizar el peso',
  track: 'advanced',
  objective:
    'Leer el mapa del bundle, encontrar lo que más pesa y entender por qué una dependencia puede ocupar mucho más de lo que usas.',
  steps: [
    {
      text: 'El mapa de stats.html dibuja cada archivo JS de dist/ como un rectángulo, dividido en sus módulos. Empieza por tu proyecto: pulsa cada rectángulo. preload-helper y modulepreload-polyfill son de Vite (para cargar contacto.js con import() y precargar módulos); tu código es main.js, utilidades.js y las URL de las imágenes.',
      visual: 'bundle-map',
    },
    {
      text: 'Hay dos medidas. «Código» es lo que queda de cada módulo después del tree shaking y antes de minificar; «Con gzip», lo que pesaría comprimido. Por eso la suma es mayor que el archivo de dist/: la minificación viene después.',
      visual: 'bundle-map',
    },
    {
      text: "Ahora un ejemplo con datos reales: quieres que una función se ejecute como mucho una vez cada 200 ms al cambiar el tamaño de la ventana. Esa función se llama debounce y está en la librería lodash. Con import debounce from 'lodash', index-….js pasa de 3,34 kB a 74,13 kB. Elige ese build en la visual.",
      visual: 'bundle-map',
    },
    {
      text: "lodash está escrito en CommonJS, un formato anterior a los módulos: Rolldown no puede saber qué partes no usas y mete la librería entera. lodash-es es la misma librería en módulos ES: con import { debounce } from 'lodash-es', entran solo 14 módulos pequeños y el archivo se queda en 5,65 kB.",
      visual: 'bundle-map',
    },
    {
      text: 'La regla: antes de añadir una dependencia, construye y mira el mapa. Busca la versión en módulos ES, importa solo lo que usas y pregúntate si podrías escribirlo tú en pocas líneas: un debounce sencillo son cinco.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 35, patch: {} },
  endState: { from: 'lesson-start', lesson: 36, run: [] },
  demo: { type: 'visual', visual: 'bundle-map' },
  challenge: {
    type: 'predict',
    prompt:
      "Tu index-….js pesa 3,34 kB. Instalas lodash (npm install lodash) y añades a main.js import debounce from 'lodash' para usar una sola función.",
    question: '¿Cuánto pesa index-….js después de npm run build?',
    options: [
      'Unos 4 kB: solo entra debounce',
      'Unos 74 kB: entra lodash entero, porque está en CommonJS y no se puede quitar lo que no usas',
      'Lo mismo: las dependencias no van en dist/',
    ],
    answer: 1,
    hints: [
      'Elige el build «Con debounce de lodash» en la visual.',
      'El tree shaking necesita módulos ES.',
      '¿Qué rectángulo ocupa casi todo el mapa?',
    ],
    solution: {
      explanation:
        "Build real: 74,13 kB (27,27 kB con gzip). Con import { debounce } from 'lodash-es' serían 5,65 kB. Todo tu JS no llegaba a 4 kB: una sola dependencia lo multiplica por 22.",
      actions: [],
    },
  },
  verification: [
    {
      question: 'En el mapa de tu proyecto, ¿qué pesa más que tu propio código?',
      options: [
        'style.css',
        'El ayudante de precarga de Vite (preload-helper), que está ahí por el import() de contacto.js',
        'index.html',
      ],
      answer: 1,
      explanation:
        'preload-helper ocupa 3 531 bytes antes de minificar; main.js, 892. Lo añade Vite porque contacto.js se carga con import().',
      hints: ['Mira el rectángulo más grande.', 'No es tuyo.', 'Está relacionado con import().'],
    },
    {
      question: "¿Por qué import { debounce } from 'lodash-es' pesa mucho menos que lodash?",
      options: [
        'Porque lodash-es está en módulos ES y el tree shaking deja solo lo que usas',
        'Porque lodash-es está comprimido',
        'Porque lodash-es no incluye debounce',
      ],
      answer: 0,
      explanation:
        'Rolldown analiza los import y export: con módulos ES sabe qué partes no se usan y las quita.',
      hints: [
        'Vuelve al paso 4.',
        'Es la misma librería.',
        'Recuerda el tree shaking (lección 22).',
      ],
    },
    {
      question: '¿Por qué la suma de los módulos del mapa es mayor que el archivo de dist/?',
      options: [
        'Porque el mapa cuenta también las imágenes',
        'Porque el mapa está mal',
        'Porque mide el código antes de minificar; el archivo final ya está minificado',
      ],
      answer: 2,
      explanation:
        'El visualizador mide cada módulo después del tree shaking y antes de la minificación.',
      hints: [
        'Vuelve al paso 2.',
        '¿Qué pasa después del tree shaking?',
        'Piensa en la lección 21.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'El peso de una web se mide, no se adivina: una dependencia mal elegida puede pesar veinte veces más que todo tu código.',
    liveDemo:
      'Abre el mapa del proyecto y pregunta qué rectángulo es más grande. Después cambia al build con lodash y deja que el grupo lo vea; termina con lodash-es.',
    commonMistake:
      'Importar una librería entera para una función, o fiarse del peso que dice npm (el de node_modules) en lugar del peso real en dist/.',
    minutes: 15,
  },
  unlocks: 37,
}
