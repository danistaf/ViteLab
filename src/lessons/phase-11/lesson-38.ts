import { MAIN_JS_L37, MAIN_JS_L38_START } from '../../content/architectureFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 38 · Convenciones de nombres
 *
 * Hechos usados (ejecuciones reales con Vite 8.4.1 en Windows, 7 dic 2026, con el proyecto de
 * la lección 37):
 * - import '@/js/secciones/Pie.js' con el archivo pie.js: en Windows el build es idéntico
 *   (index-….js 3,38 kB) y npm run dev responde 200, porque el sistema de archivos de Windows no
 *   distingue mayúsculas. En Linux (GitHub Actions) el archivo Pie.js no existe: es un sistema
 *   que sí las distingue (no ejecutado aquí; es como funcionan esos sistemas de archivos).
 */
export const lesson38: Lesson = {
  id: 38,
  phase: 11,
  title: 'Convenciones de nombres',
  track: 'advanced',
  objective:
    'Nombrar archivos, carpetas, funciones y clases con un criterio fijo, y saber por qué las mayúsculas en los nombres de archivo dan problemas al publicar.',
  steps: [
    {
      text: 'Una convención es un acuerdo sobre cómo se escriben los nombres. No hace que el código funcione mejor: hace que se lea igual en todo el proyecto y que nadie tenga que preguntar cómo se llama algo.',
    },
    {
      text: 'Las del curso: archivos y carpetas en minúsculas con guiones (pie.js, pagina-contacto.js); funciones en camelCase y con un verbo (mostrarPortada, formatearPrecio); clases CSS en minúsculas con guiones (.cabecera, .menu). Sin espacios, sin acentos y sin ñ en los nombres de archivo. Mira cómo está tu proyecto.',
      visual: 'naming-check',
    },
    {
      text: 'Un compañero ha guardado el pie como PieDePagina.js. En tu ordenador funciona, pero rompe la convención. Y hay algo peor: Windows y macOS no distinguen mayúsculas en los nombres de archivo; Linux sí. Con Vite 8.4.1 en Windows, importar Pie.js cuando el archivo es pie.js funciona igual, sin ningún aviso.',
      visual: 'naming-check',
    },
    {
      text: 'GitHub Actions construye tu web en Linux: allí Pie.js y pie.js son archivos distintos y el build falla porque no encuentra el archivo. Con todo en minúsculas, ese error no puede pasar. En esta simulación, como en GitHub, las mayúsculas cuentan.',
    },
    {
      text: 'Para renombrar, usa «Mover o renombrar» en el panel Proyecto y cambia también el import: el nombre del archivo y la ruta tienen que coincidir letra a letra.',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 37,
    patch: {
      move: [['src/js/secciones/pie.js', 'src/js/secciones/PieDePagina.js']],
      add: { 'src/js/main.js': { kind: 'text', content: MAIN_JS_L38_START } },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 38,
    run: [
      { type: 'move', from: 'src/js/secciones/PieDePagina.js', to: 'src/js/secciones/pie.js' },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L37 },
    ],
  },
  demo: { type: 'visual', visual: 'naming-check' },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Renombra src/js/secciones/PieDePagina.js a pie.js, como el resto de archivos del proyecto, y cambia el import de main.js para que use el nombre nuevo. Comprueba en la visual que no queda ningún nombre fuera de la convención.',
    validator:
      'file-exists:src/js/secciones/pie.js && file-missing:src/js/secciones/PieDePagina.js && file-matches:src/js/main.js::[\'"]@/js/secciones/pie\\.js[\'"] && no-broken-refs',
    hints: [
      'Son dos cambios: el nombre del archivo y la ruta del import en main.js.',
      'En el panel Proyecto, selecciona PieDePagina.js y pulsa «Mover o renombrar»: src/js/secciones/pie.js.',
      "En main.js: import { mostrarPie } from '@/js/secciones/pie.js'.",
    ],
    solution: {
      explanation:
        'El proyecto vuelve a estar todo en minúsculas con guiones. npm run build da el mismo resultado que en la lección 37: el nombre del archivo no llega a dist/, solo su código.',
      actions: [
        { type: 'move', from: 'src/js/secciones/PieDePagina.js', to: 'src/js/secciones/pie.js' },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L37 },
      ],
    },
  },
  verification: [
    {
      question:
        "En Windows, main.js importa '@/js/secciones/Pie.js' y el archivo se llama pie.js. ¿Qué pasa en GitHub Actions?",
      options: [
        'Lo mismo que en Windows: funciona',
        'Vite corrige el nombre solo',
        'El build falla: en Linux, Pie.js y pie.js son nombres distintos y Pie.js no existe',
      ],
      answer: 2,
      explanation:
        'Windows no distingue mayúsculas en los nombres de archivo (comprobado: el build es idéntico); Linux sí. El error aparece al publicar, no en tu ordenador.',
      hints: [
        'Vuelve al paso 4.',
        '¿Qué sistema usa GitHub Actions?',
        'Linux distingue mayúsculas.',
      ],
    },
    {
      question: '¿Qué nombre sigue la convención del curso para un archivo JS de una sección?',
      options: ['Seccion Servicios.js', 'seccion-servicios.js', 'SECCION_servicios.js'],
      answer: 1,
      explanation: 'Minúsculas, palabras separadas por guiones, sin espacios ni acentos.',
      hints: ['Mira la visual.', 'Sin espacios.', 'Sin mayúsculas.'],
    },
    {
      question: '¿Cómo se escribe, según la convención, una función que pinta los servicios?',
      options: ['mostrarServicios', 'MostrarServicios', 'mostrar-servicios'],
      answer: 0,
      explanation:
        'Las funciones van en camelCase y empiezan por un verbo. mostrar-servicios ni siquiera es un nombre válido en JavaScript: el guion es una resta.',
      hints: [
        'Mira las funciones del proyecto.',
        'Empieza en minúscula.',
        'El guion es un operador.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Nombres en minúsculas con guiones para archivos, camelCase con verbo para funciones: consistencia y ningún susto al publicar en Linux.',
    liveDemo:
      'Enseña la visual con PieDePagina.js marcado. Cuenta que en Windows importar Pie.js con el archivo pie.js funciona (es real) y pregunta qué pasará en GitHub Actions. Renombra y corrige el import.',
    commonMistake:
      'Renombrar el archivo y olvidar el import, o cambiar solo una letra de mayúscula a minúscula y no tocar la ruta.',
    minutes: 15,
  },
  unlocks: 39,
}
