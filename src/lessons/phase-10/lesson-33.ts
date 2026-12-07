import { VITE_CONFIG_L32 } from '../../content/configFiles'
import { VITE_CONFIG_L33 } from '../../content/pluginFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 33 · El sistema de plugins
 *
 * Hechos usados (documentación «Plugin API» de Vite y ejecuciones reales de Vite 8.4.1 con el
 * proyecto de la lección 32, 7 dic 2026):
 * - Orden de los hooks en build y en dev: ver src/engine/config/plugins.ts.
 * - Con el plugin aviso, npm run build escribe «Empieza el build» justo después de
 *   «vite v8.4.1 building…» y «dist/ está listo» después de «✓ built in», antes del registro de
 *   vite-plugin-image-optimizer. npm run dev también escribe «Empieza el build».
 * - vite-imagetools: enforce 'pre'. vite-plugin-image-optimizer: enforce 'post', apply 'build'.
 */
export const lesson33: Lesson = {
  id: 33,
  phase: 10,
  title: 'El sistema de plugins',
  track: 'advanced',
  objective:
    'Entender qué es un plugin, en qué orden llama Vite a sus hooks y escribir un plugin propio en vite.config.js.',
  steps: [
    {
      text: 'Ya usas plugins: imagetools() y ViteImageOptimizer() en vite.config.js. Cada llamada devuelve un objeto con un name y unas funciones con nombres fijos, los hooks. Vite llama a cada hook en un momento concreto del build o del servidor.',
    },
    {
      text: 'Recorre el build paso a paso en la visual. Algunos hooks se llaman una vez (buildStart, closeBundle) y otros una vez por módulo (load, transform) o por archivo JS (renderChunk). Las líneas con › son lo que ves en la terminal: así sabes en qué momento estás.',
      visual: 'plugin-pipeline',
    },
    {
      text: 'Cambia a npm run dev: no hay dist/, pero Vite llama a buildStart al arrancar y a load y transform cuando el navegador pide cada archivo. configureServer y transformIndexHtml son hooks propios de Vite; el resto los comparte con Rolldown.',
      visual: 'plugin-pipeline',
    },
    {
      text: "El orden de la lista no es todo: enforce: 'pre' pone un plugin delante de los normales y enforce: 'post', detrás. vite-imagetools es pre (tiene que leer portada.jpg antes que nadie) y el optimizador es post y apply: 'build' (solo trabaja al construir, con los archivos ya generados).",
    },
    {
      text: "Un plugin propio es una función que devuelve ese objeto. aviso() tiene name: 'aviso' y dos hooks: buildStart escribe «Empieza el build» y closeBundle, «dist/ está listo». Se añade a la lista: plugins: [imagetools(), ViteImageOptimizer(…), aviso()].",
    },
  ],
  startState: { from: 'lesson-end', lesson: 32, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 33,
    run: [{ type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L33 }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Sin plugin propio', filename: 'vite.config.js', content: VITE_CONFIG_L32 },
    right: { label: 'Con el plugin aviso', filename: 'vite.config.js', content: VITE_CONFIG_L33 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Escribe en vite.config.js, antes de export default, una función aviso() que devuelva un plugin con name: 'aviso', un hook buildStart() que haga console.log('Empieza el build') y un hook closeBundle() que haga console.log('dist/ está listo'). Añade aviso() al final de la lista plugins y ejecuta npm run build.",
    validator:
      'plugin-log:buildStart && plugin-log:closeBundle && matches:name\\s*:\\s*[\'"]aviso[\'"] && alias:@=src',
    hints: [
      'La función devuelve un objeto: return { name: …, buildStart() { … }, closeBundle() { … } }.',
      "Dentro de cada hook, una sola línea: console.log('Empieza el build') en buildStart y console.log('dist/ está listo') en closeBundle.",
      'Si el plugin no hace nada, revisa la lista: tiene que acabar en aviso() con paréntesis, porque lo que va en plugins es el objeto que devuelve la función.',
    ],
    solution: {
      explanation:
        'npm run build escribe «Empieza el build» justo después de «vite v8.4.1 building…» y «dist/ está listo» después de «✓ built in». Con npm run dev también verás «Empieza el build»: buildStart existe en los dos.',
      actions: [{ type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L33 }],
    },
  },
  verification: [
    {
      question: '¿Qué hook llama Vite una vez por cada módulo para que un plugin cambie su código?',
      options: ['buildStart', 'closeBundle', 'transform'],
      answer: 2,
      explanation:
        'transform recibe el código y el nombre de cada módulo, y puede devolver otro código. buildStart y closeBundle se llaman una sola vez.',
      hints: ['Mira la visual.', 'Busca un hook que se repite.', 'Va después de load.'],
    },
    {
      question: '¿Escribe algo el plugin aviso con npm run dev?',
      options: [
        'Sí: «Empieza el build», porque Vite también llama a buildStart al arrancar el servidor',
        'No: en dev no hay build',
        'Sí: los dos mensajes',
      ],
      answer: 0,
      explanation:
        'Comprobado con Vite 8.4.1: «Empieza el build» aparece antes de «ready in». closeBundle no se llama al arrancar.',
      hints: [
        'Cambia la visual a npm run dev.',
        '¿Está buildStart en la lista?',
        '¿Y closeBundle?',
      ],
    },
    {
      question: "vite-plugin-image-optimizer tiene apply: 'build'. ¿Qué hace con npm run dev?",
      options: [
        'Optimiza las imágenes al pedirlas',
        'Nada: Vite no lo usa en el servidor de desarrollo',
        'Da un error',
      ],
      answer: 1,
      explanation:
        "apply: 'build' significa «solo al construir». En dev, las imágenes se sirven tal cual.",
      hints: ['apply dice cuándo se usa.', 'build no es dev.', 'Vuelve al paso 4.'],
    },
  ],
  presenter: {
    keyIdea:
      'Un plugin es un objeto con hooks: Vite los llama en un orden fijo, y ese orden explica qué puede hacer cada plugin.',
    liveDemo:
      'Recorre la tubería del build en la visual. Después escribe aviso() en vite.config.js, ejecuta npm run build y señala dónde aparece cada mensaje; arranca npm run dev para ver que buildStart también se llama.',
    commonMistake:
      'Poner aviso sin paréntesis en la lista de plugins, o esperar que closeBundle se escriba al arrancar el servidor de desarrollo.',
    minutes: 20,
  },
  unlocks: 34,
}
