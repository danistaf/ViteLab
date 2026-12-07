import { ENV_STAGING_L31, VITE_CONFIG_L29, VITE_CONFIG_L31 } from '../../content/configFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 31 · Configuración por entorno
 *
 * Hechos usados (documentación «Conditional Config» y «Modes», y ejecuciones reales de
 * Vite 8.4.1 con el proyecto de la lección 30, 6 dic 2026):
 * - defineConfig(({ command }) => ({ base: command === 'build' ? '/mi-web/' : '/' … })):
 *   npm run dev muestra «Local: http://localhost:3000/»; el build sigue en /mi-web/ y es
 *   idéntico al de la lección 30.
 * - vite build --mode staging: «vite v8.4.1 building client environment for staging...», lee
 *   .env y .env.staging y el pie queda «Mi web (pruebas) · staging» (index-….js 3,33 kB).
 */
export const lesson31: Lesson = {
  id: 31,
  phase: 9,
  title: 'Configuración por entorno',
  track: 'advanced',
  objective:
    'Cambiar la configuración según el comando (dev o build) y crear un modo propio, staging, con sus propias variables.',
  steps: [
    {
      text: "Hasta ahora, base: '/mi-web/' vale para todo. En dev no hace falta: escribir /mi-web/ en cada URL local solo estorba. Lo ideal: '/' en desarrollo y '/mi-web/' al construir para GitHub Pages.",
    },
    {
      text: "defineConfig también acepta una función. Vite la llama con { command, mode }: command es 'serve' con npm run dev y 'build' con npm run build. La función devuelve el objeto de configuración de siempre.",
    },
    {
      text: "Con base: command === 'build' ? '/mi-web/' : '/', npm run dev muestra http://localhost:3000/ y el build sigue usando /mi-web/. Cambia la orden en la visual y mira la base.",
      visual: 'env-sandbox',
    },
    {
      text: "El modo decide qué .env se lee. Además de development y production puedes inventar otros: vite build --mode staging lee .env y .env.staging, y import.meta.env.MODE vale 'staging'. Sirve, por ejemplo, para una versión de pruebas con otro nombre.",
      visual: 'env-sandbox',
    },
    {
      text: 'command y mode son cosas distintas: un build en modo staging sigue siendo un build (command \'build\', PROD true), solo cambian las variables. Para no escribir la orden entera, puedes añadir a package.json un script "build:staging": "vite build --mode staging".',
    },
  ],
  startState: { from: 'lesson-end', lesson: 30, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 31,
    run: [
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L31 },
      { type: 'write', path: '.env.staging', content: ENV_STAGING_L31 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Un objeto', filename: 'vite.config.js', content: VITE_CONFIG_L29 },
    right: {
      label: 'Una función de command',
      filename: 'vite.config.js',
      content: VITE_CONFIG_L31,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Convierte la configuración en una función: defineConfig(({ command }) => ({ … })), con base: command === 'build' ? '/mi-web/' : '/'. Crea también .env.staging con VITE_NOMBRE_WEB=Mi web (pruebas) y prueba npx vite build --mode staging.",
    validator:
      'config-base:serve=/;build=/mi-web/ && matches:defineConfig\\(\\s*\\(\\s*\\{[^}]*\\bcommand\\b[^}]*\\}\\s*\\)\\s*=>\\s*\\(\\s*\\{ && alias:@=src && file-matches:.env.staging::^\\s*VITE_NOMBRE_WEB\\s*=\\s*\\S',
    hints: [
      'El objeto de siempre queda dentro de la función: ({ command }) => ({ …lo que ya tenías… }). Los paréntesis alrededor de las llaves hacen que la flecha devuelva el objeto.',
      "Cambia la línea de base por: base: command === 'build' ? '/mi-web/' : '/',",
      'Al final, la llamada se cierra con }))  en lugar de }). Después crea .env.staging en la raíz con VITE_NOMBRE_WEB=Mi web (pruebas).',
    ],
    solution: {
      explanation:
        'npm run dev abre http://localhost:3000/. npx vite build --mode staging muestra «building client environment for staging...» y el pie del build dice «Mi web (pruebas) · staging».',
      actions: [
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L31 },
        { type: 'write', path: '.env.staging', content: ENV_STAGING_L31 },
      ],
    },
  },
  verification: [
    {
      question:
        "Con base: command === 'build' ? '/mi-web/' : '/', ¿qué URL muestra npm run dev (puerto 3000)?",
      options: [
        'http://localhost:3000/mi-web/',
        'http://localhost:3000/',
        'http://localhost:5173/',
      ],
      answer: 1,
      explanation: "npm run dev llama a la función con command 'serve': la base es '/'.",
      hints: ['¿Qué command tiene npm run dev?', 'Lee el ternario.', 'Vuelve al paso 3.'],
    },
    {
      question: '¿Qué archivos .env lee vite build --mode staging?',
      options: [
        '.env.production y .env.staging',
        '.env y .env.staging (y sus .local, si existen)',
        'Solo .env.staging',
      ],
      answer: 1,
      explanation:
        'El modo staging sustituye a production: .env.production no se lee. .env se lee siempre.',
      hints: ['Prueba en la visual.', 'El modo ya no es production.', '.env es común a todos.'],
    },
    {
      question: 'En un build con --mode staging, ¿qué vale import.meta.env.PROD?',
      options: ['true: sigue siendo un build', 'false: el modo no es production', 'undefined'],
      answer: 0,
      explanation:
        'El modo cambia las variables, no el tipo de orden: un build siempre es para producción (PROD true, DEV false).',
      hints: [
        'Vuelve al paso 5.',
        'command y mode son distintos.',
        'Mira import.meta.env en la visual.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'command dice qué hace Vite (servir o construir) y mode qué variables usa: se combinan con una configuración en forma de función.',
    liveDemo:
      'Convierte vite.config.js en función y enseña la URL de dev sin /mi-web/. Después ejecuta npx vite build --mode staging y abre el JS: «Mi web (pruebas) · staging».',
    commonMistake:
      "Olvidar los paréntesis de ({ … }) y que la flecha no devuelva nada, o comparar con command === 'dev' (el valor es 'serve').",
    minutes: 15,
  },
  unlocks: 32,
}
