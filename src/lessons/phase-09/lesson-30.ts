import { ENV_L30, ENV_PRODUCTION_L30, MAIN_JS_L29, MAIN_JS_L30 } from '../../content/configFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 30 · Variables de entorno
 *
 * Hechos usados (documentación «Env Variables and Modes» y ejecuciones reales de Vite 8.4.1
 * con el proyecto de la lección 29, 6 dic 2026):
 * - Vite lee .env, .env.local, .env.[modo] y .env.[modo].local; solo expone las variables
 *   con prefijo VITE_. En dev: import.meta.env = {"BASE_URL": "/mi-web/", "DEV": true,
 *   "MODE": "development", "PROD": false, "SSR": false, "VITE_NOMBRE_WEB": "Mi web"}.
 * - En el build, el JS lleva el valor escrito: `© ${t()} Mi web en producción · production`
 *   y console.log(`Clave:`,void 0). index-….js pasa de 3,30 kB a 3,34 kB.
 * - La plantilla de Vite ignora *.local en .gitignore.
 */
export const lesson30: Lesson = {
  id: 30,
  phase: 9,
  title: 'Variables de entorno',
  track: 'advanced',
  objective:
    'Guardar valores del proyecto en archivos .env, leerlos con import.meta.env y entender qué llega al navegador.',
  steps: [
    {
      text: 'El nombre de la web está escrito a mano en el pie. Si cambia, o si quieres otro en producción, hay que tocar el código. Las variables de entorno sacan esos valores a archivos aparte.',
    },
    {
      text: 'Un archivo .env tiene una variable por línea: VITE_NOMBRE_WEB=Mi web. Escríbelo sin espacios alrededor del =; las comillas no hacen falta. Los valores siempre son texto. Las líneas con # son comentarios.',
    },
    {
      text: 'En tu código, la variable está en import.meta.env.VITE_NOMBRE_WEB. Solo llegan al navegador las que empiezan por VITE_: el resto (como CLAVE_SECRETA) valen undefined. Así Vite evita publicar por error algo que no debía salir de tu ordenador.',
      visual: 'env-sandbox',
    },
    {
      text: 'Vite lee varios archivos y el último manda: .env, .env.local, .env.[modo] y .env.[modo].local. npm run build usa el modo production, así que .env.production gana a .env. Los .local son para tu ordenador: la plantilla de Vite ya los ignora en .gitignore.',
      visual: 'env-sandbox',
    },
    {
      text: 'Ojo: en el build, Vite escribe el valor dentro del JS. Cualquiera que abra dist/assets/index-….js lee «Mi web en producción». Una variable VITE_ nunca es un secreto: ni contraseñas ni claves privadas.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 29, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 30,
    run: [
      { type: 'write', path: '.env', content: ENV_L30 },
      { type: 'write', path: '.env.production', content: ENV_PRODUCTION_L30 },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L30 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Nombre escrito a mano', filename: 'src/js/main.js', content: MAIN_JS_L29 },
    right: { label: 'Nombre desde .env', filename: 'src/js/main.js', content: MAIN_JS_L30 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: '.env',
    prompt:
      'Crea .env en la raíz con VITE_NOMBRE_WEB=Mi web y CLAVE_SECRETA=no-la-publiques. Crea .env.production con VITE_NOMBRE_WEB=Mi web en producción. En el pie de src/js/main.js, cambia «Mi web» por ${import.meta.env.VITE_NOMBRE_WEB}.',
    validator:
      'matches:^\\s*VITE_NOMBRE_WEB\\s*=\\s*\\S && matches:^\\s*CLAVE_SECRETA\\s*= && file-matches:.env.production::^\\s*VITE_NOMBRE_WEB\\s*=\\s*\\S && file-matches:src/js/main.js::\\$\\{\\s*import\\.meta\\.env\\.VITE_NOMBRE_WEB\\s*\\}',
    hints: [
      'Son dos archivos nuevos en la raíz (junto a package.json) y un cambio en main.js. Créalos desde el panel Proyecto.',
      'Cada línea de .env es NOMBRE=valor, sin comillas: VITE_NOMBRE_WEB=Mi web',
      'En main.js, el pie queda así: `© ${anioActual()} ${import.meta.env.VITE_NOMBRE_WEB} · ${import.meta.env.MODE}`',
    ],
    solution: {
      explanation:
        'Con npm run dev el pie dice «Mi web · development». Ejecuta npm run build y npm run preview: dice «Mi web en producción · production», y el JS de dist/ lleva el texto escrito.',
      actions: [
        { type: 'write', path: '.env', content: ENV_L30 },
        { type: 'write', path: '.env.production', content: ENV_PRODUCTION_L30 },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L30 },
      ],
    },
  },
  verification: [
    {
      question:
        '.env tiene VITE_NOMBRE_WEB y CLAVE_SECRETA. ¿Qué vale import.meta.env.CLAVE_SECRETA en el navegador?',
      options: ["'no-la-publiques'", 'undefined', 'Un error al arrancar'],
      answer: 1,
      explanation:
        'Solo se exponen las que empiezan por VITE_. En el build real queda como void 0, que es undefined.',
      hints: ['Mira el prefijo.', 'Vuelve al paso 3.', 'Prueba en la visual.'],
    },
    {
      question:
        'VITE_NOMBRE_WEB está en .env («Mi web») y en .env.production («Mi web en producción»). ¿Qué sale con npm run build?',
      options: ['Mi web', 'Las dos, separadas por una coma', 'Mi web en producción'],
      answer: 2,
      explanation:
        'El build usa el modo production y .env.production se lee después de .env: su valor gana.',
      hints: ['¿Qué modo usa el build?', 'El último archivo leído manda.', 'Vuelve al paso 4.'],
    },
    {
      question: '¿Puedes guardar la clave privada de una API en VITE_CLAVE_API?',
      options: [
        'No: Vite escribe su valor en el JS de dist/ y cualquiera lo puede leer',
        'Sí: .env no se sube a GitHub',
        'Sí, si está en .env.production',
      ],
      answer: 0,
      explanation:
        'Todo lo que lleva VITE_ acaba dentro del JS que descarga el navegador. Los secretos se quedan en un servidor.',
      hints: ['Vuelve al paso 5.', '¿Dónde acaba el valor?', 'Abre el JS de dist/.'],
    },
  ],
  presenter: {
    keyIdea:
      'Las variables VITE_ llegan al navegador y quedan escritas en el build: son configuración, no secretos.',
    liveDemo:
      'Con npm run dev, enseña el pie («Mi web · development»). Haz npm run build, abre dist/assets/index-….js y busca «Mi web en producción» y void 0 en el console.log.',
    commonMistake:
      'Olvidar el prefijo VITE_ y no entender por qué la variable vale undefined; o creer que un valor de .env está oculto.',
    minutes: 15,
  },
  unlocks: 31,
}
