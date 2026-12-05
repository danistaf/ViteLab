import { DEV_PORT } from '../../content/realOutputs'
import type { Lesson } from '../../engine/types'
import { courseStyleCss, LOGO_PATH } from '../shared/projects'

const NEW_ACCENT = '#c2410c'

/**
 * Lección 6 · Servidor de desarrollo (demo estrella: HMR)
 *
 * Hechos usados:
 * - npm run dev ejecuta vite y sirve en http://localhost:5173 (salida real capturada).
 * - En dev, Vite inyecta /@vite/client y sirve cada módulo por separado.
 * - Un cambio de CSS importado se aplica en caliente; un cambio de JS sin
 *   import.meta.hot.accept o de index.html recarga la página (DECISIONES D28).
 */
export const lesson06: Lesson = {
  id: 6,
  phase: 3,
  title: 'Servidor de desarrollo',
  track: 'core',
  objective:
    'Arrancar el servidor de desarrollo, leer sus peticiones en la pestaña Network y comprobar cómo el HMR aplica un cambio de CSS sin recargar la página.',
  steps: [
    {
      text: `npm run dev lanza el servidor de desarrollo de Vite en http://localhost:${DEV_PORT}. La terminal queda ocupada mientras funciona: se para con q o con Ctrl+C.`,
    },
    {
      text: 'En el navegador, DevTools (F12) tiene una pestaña Network con cada archivo que se pide. Esta la simulamos con tu proyecto. Pulsa «Recargar» y observa el orden.',
      visual: 'network-panel',
    },
    {
      text: 'main.js y style.css llegan por separado, con sus rutas de src/. En desarrollo Vite no empaqueta: sirve cada módulo cuando se pide. @vite/client es el código que mantiene el HMR conectado.',
      visual: 'network-panel',
    },
    {
      text: 'Ahora el HMR. Escribe algo en las dos páginas y cambia el color: con HMR el CSS cambia en caliente y conservas lo escrito; la recarga completa lo borra.',
      visual: 'hmr-vs-reload',
    },
    {
      text: 'En tu proyecto: con npm run dev en marcha, cambia --color-acento en src/css/style.css. La cabecera de la vista previa cambia sin recargar. Un cambio en main.js, en cambio, recarga la página.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 5 },
  endState: {
    from: 'lesson-start',
    lesson: 6,
    patch: { add: { 'src/css/style.css': { kind: 'text', content: courseStyleCss(NEW_ACCENT) } } },
  },
  demo: {
    type: 'simulator',
    mode: 'dev',
    script: [
      { type: 'request', path: 'index.html' },
      { type: 'request', path: LOGO_PATH },
      { type: 'request', path: 'src/js/main.js' },
      { type: 'request', path: 'src/css/style.css' },
      { type: 'hmr', path: 'src/css/style.css', update: 'css' },
      { type: 'hmr', path: 'src/js/main.js', update: 'full-reload' },
    ],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/css/style.css',
    prompt:
      'Arranca el servidor con npm run dev y cambia el valor de --color-acento en src/css/style.css por otro color. Comprueba en la vista previa que la cabecera cambia sin recargar.',
    validator:
      'changed && matches:--color-acento\\s*:\\s*[^;\\s][^;]*; && not-contains:--color-acento: #5b3cc4',
    hints: [
      'Abre src/css/style.css en el panel Proyecto: la variable está al principio, dentro de :root.',
      'Cambia solo el valor que hay tras los dos puntos y conserva el punto y coma final.',
      `Por ejemplo: --color-acento: ${NEW_ACCENT}; Con npm run dev en marcha, la vista previa lo aplica al momento.`,
    ],
    solution: {
      explanation: `Basta con cambiar el valor de la variable, por ejemplo a ${NEW_ACCENT}. Como es CSS importado por main.js, Vite lo sustituye en caliente: la cabecera cambia y la página no se recarga.`,
      actions: [
        { type: 'command', input: 'npm run dev' },
        { type: 'write', path: 'src/css/style.css', content: courseStyleCss(NEW_ACCENT) },
      ],
    },
  },
  verification: [
    {
      question:
        'Con npm run dev en marcha, escribes npm run build en la misma terminal. ¿Qué pasa?',
      options: [
        'Se hace el build a la vez que funciona el servidor',
        'Nada: el servidor ocupa la terminal. Páralo con q o Ctrl+C, o abre otra terminal',
        'Se reinicia el servidor de desarrollo',
      ],
      answer: 1,
      explanation:
        'Mientras el servidor está en marcha, la terminal le pertenece. Para lanzar otro comando, páralo o abre una segunda terminal.',
      hints: [
        'Vuelve al paso 1.',
        'Pruébalo en la terminal simulada.',
        '¿Qué teclas paran el servidor?',
      ],
    },
    {
      question: 'En la pestaña Network en desarrollo, ¿cómo llegan main.js y style.css?',
      options: [
        'Por separado, cada uno con su ruta de src/',
        'Juntos en un único archivo con hash',
        'No llegan hasta que haces build',
      ],
      answer: 0,
      explanation:
        'En dev Vite sirve cada módulo cuando el navegador lo pide. Unirlos en archivos con hash es cosa del build.',
      hints: [
        'Mira la tabla del paso 2.',
        'En desarrollo, Vite no empaqueta.',
        'Los nombres con hash son de dist/.',
      ],
    },
    {
      question: 'Con el servidor en marcha cambias un texto dentro de main.js. ¿Qué hace Vite?',
      options: [
        'Sustituye solo el CSS',
        'Nada hasta reiniciar el servidor',
        'Recarga la página completa',
      ],
      answer: 2,
      explanation:
        'main.js no tiene código de HMR propio, así que Vite no puede sustituirlo en caliente: recarga la página. El CSS sí se actualiza sin recargar.',
      hints: [
        'Lee el último paso.',
        'El HMR en caliente sin código extra es para el CSS.',
        'Prueba a editar src/js/main.js con el servidor en marcha y mira el aviso de la vista previa.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'npm run dev sirve el código tal cual, módulo a módulo, y con HMR aplica los cambios de CSS sin recargar.',
    liveDemo:
      'Arranca npm run dev, enseña la tabla Network y pulsa Recargar. Escribe en el formulario del experimento y cambia el color. Después cambia --color-acento en el proyecto y luego un texto de main.js para comparar.',
    commonMistake:
      'Intentar ejecutar otro comando en la terminal ocupada por el servidor, o abrir index.html con doble clic en vez de usar la dirección de localhost.',
    minutes: 12,
  },
  unlocks: 7,
}
