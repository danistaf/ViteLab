import { CONTACTO_JS, MAIN_JS_L23_DYNAMIC, MAIN_JS_L23_STATIC } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'

/**
 * Lección 23 · División de código y lazy loading
 *
 * Hechos usados (builds reales de Vite 8.4.1, base '/mi-web/', 6 dic 2026):
 * - Con import estático todo va en index-….js (1,26 kB).
 * - Con await import('./contacto.js') el build crea contacto-….js (0,23 kB), que el
 *   navegador descarga al pulsar. index-….js pasa a 2,91 kB porque Vite añade su ayudante
 *   de precarga (__vitePreload), que se paga una sola vez.
 * - El build cuenta un módulo más (8 en lugar de 7): vite/preload-helper.
 */
export const lesson23: Lesson = {
  id: 23,
  phase: 7,
  title: 'División de código y lazy loading',
  track: 'core',
  objective:
    'Separar en otro archivo el código que no hace falta al abrir la página y cargarlo con import() cuando se necesita.',
  steps: [
    {
      text: 'Tu proyecto tiene un módulo nuevo, src/js/contacto.js, que pinta el formulario de contacto al pulsar «Contacto» en el menú. Ahora se importa arriba de main.js, así que viaja en index-….js aunque nadie pulse.',
      visual: 'lazy-loading',
    },
    {
      text: 'import(\'./contacto.js\') es la versión dinámica de import: se ejecuta cuando el código llega a esa línea y devuelve una promesa con lo que exporta el módulo. Con await esperas a que llegue.',
    },
    {
      text: 'Al construir, cada import() se convierte en un fragmento aparte (contacto-….js). El navegador lo descarga la primera vez que hace falta. A esto se le llama lazy loading o carga diferida.',
      visual: 'lazy-loading',
    },
    {
      text: 'Ojo con el tamaño: para gestionar los fragmentos, Vite añade a index-….js un ayudante de precarga de 1,6 kB. Con un formulario pequeño no compensa; con código grande (un mapa, gráficos, un editor) sí.',
      visual: 'lazy-loading',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 22,
    patch: {
      add: {
        'src/js/contacto.js': { kind: 'text', content: CONTACTO_JS },
        'src/js/main.js': { kind: 'text', content: MAIN_JS_L23_STATIC },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 23,
    run: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L23_DYNAMIC }],
  },
  demo: {
    type: 'compare',
    left: { label: 'import estático', filename: 'src/js/main.js', content: MAIN_JS_L23_STATIC },
    right: { label: 'import() dinámico', filename: 'src/js/main.js', content: MAIN_JS_L23_DYNAMIC },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Haz que contacto.js se descargue solo al pulsar «Contacto»: quita el import de arriba y, dentro del manejador del clic (que pasa a ser async), carga el módulo con const { mostrarContacto } = await import(\'./contacto.js\').',
    validator:
      'matches:await\\s+import\\(\\s*[\'"]\\./contacto\\.js[\'"]\\s*\\) && matches:addEventListener\\([\'"]click[\'"]\\s*,\\s*async && not-matches:^\\s*import\\s*\\{[^}]*\\bmostrarContacto\\b[^}]*\\}\\s*from && reachable:src/js/contacto.js',
    hints: [
      "Borra la línea import { mostrarContacto } from './contacto.js'.",
      'Escribe async delante de () => en el addEventListener: await solo funciona dentro de funciones async.',
      "Dentro del manejador, antes de llamar a mostrarContacto: const { mostrarContacto } = await import('./contacto.js')",
    ],
    solution: {
      explanation:
        'Ahora contacto.js no viaja en index-….js. Ejecuta npm run build: dist/assets/ tiene contacto-….js, y la visual muestra que llega al pulsar.',
      actions: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L23_DYNAMIC }],
    },
  },
  verification: [
    {
      question: '¿Qué devuelve import(\'./contacto.js\')?',
      options: [
        'Una promesa con lo que exporta el módulo',
        'El texto del archivo',
        'Nada: solo descarga el archivo',
      ],
      answer: 0,
      explanation: 'Por eso se usa con await (o .then): hay que esperar a que el módulo llegue.',
      hints: ['Vuelve al paso 2.', 'Por eso hace falta await.', 'Es asíncrono.'],
    },
    {
      question: '¿Cuándo descarga el navegador contacto-….js después del cambio?',
      options: [
        'Al abrir la página, junto con index-….js',
        'La primera vez que se pulsa «Contacto»',
        'Nunca: el build lo borra',
      ],
      answer: 1,
      explanation: 'Es carga diferida: el fragmento llega cuando el código llega a import().',
      hints: ['Prueba el botón de la visual.', 'Vuelve al paso 3.', 'Lazy significa perezoso.'],
    },
    {
      question: 'En tu proyecto, index-….js pasa de 1,26 kB a 2,91 kB al usar import(). ¿Por qué?',
      options: [
        'Porque contacto.js se copia dos veces',
        'Porque Vite añade un ayudante para cargar fragmentos, que solo compensa con código grande',
        'Porque el build deja de minificar',
      ],
      answer: 1,
      explanation:
        'El ayudante de precarga se paga una vez. Dividir compensa cuando lo que se aplaza pesa más que eso.',
      hints: ['Vuelve al paso 4.', 'Vite añade código propio.', 'Se llama __vitePreload.'],
    },
  ],
  presenter: {
    keyIdea:
      'import() parte el build en fragmentos que llegan cuando hacen falta. Compensa con código grande.',
    liveDemo:
      'Haz el reto, ejecuta npm run build y enseña contacto-….js en dist/assets/. En la visual, recarga y pulsa «Contacto» para ver cuándo llega. En la vista previa, pulsa Contacto en el menú.',
    commonMistake:
      'Usar await import() fuera de una función async, o partir en fragmentos módulos diminutos que no compensan.',
    minutes: 12,
  },
  unlocks: 24,
}
