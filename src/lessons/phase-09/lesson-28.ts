import { VITE_CONFIG_L28 } from '../../content/configFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 28 · El archivo vite.config.js
 *
 * Hechos usados (documentación «Configuring Vite» y «Server/Build Options», y ejecuciones
 * reales de Vite 8.4.1 con el proyecto de la lección 27, 6 dic 2026):
 * - Con server.port 3000: «Local: http://localhost:3000/mi-web/». preview sigue en 4173
 *   (preview.port no hereda server.port).
 * - Guardar vite.config.js con el servidor en marcha: «vite.config.js changed, restarting
 *   server...» y «server restarted.», con la URL nueva.
 * - build.outDir 'docs': los mismos archivos, en docs/. build.minify false: JS 6,07 kB en
 *   lugar de 3,30 kB y CSS 1,18 kB en lugar de 0,89 kB.
 */
export const lesson28: Lesson = {
  id: 28,
  phase: 9,
  title: 'El archivo vite.config.js',
  track: 'advanced',
  objective:
    'Entender qué es vite.config.js, cambiar el puerto del servidor de desarrollo y saber qué hacen base, build.outDir y build.minify.',
  steps: [
    {
      text: 'vite.config.js ya está en tu proyecto: en la fase 5 pusiste base y en la 8, los plugins de imágenes. Es un módulo JavaScript que Node ejecuta antes de arrancar Vite. defineConfig no cambia nada; solo ayuda al editor a sugerirte las opciones.',
    },
    {
      text: 'Cada opción tiene un valor por defecto: si no la escribes, Vite usa ese. Prueba en la visual: empieza con los valores de tu archivo y enseña lo que hace Vite con cada cambio, con salidas reales.',
      visual: 'config-sandbox',
    },
    {
      text: 'server agrupa las opciones del servidor de desarrollo. Con server: { port: 3000 }, npm run dev muestra «Local: http://localhost:3000/mi-web/». npm run preview no cambia: sigue en el 4173, porque tiene su propia opción, preview.port.',
    },
    {
      text: 'build agrupa las opciones de npm run build. outDir cambia la carpeta de salida (docs/ en lugar de dist/). minify: false deja el código sin comprimir: útil para leerlo, nunca para publicarlo. El JS pasa de 3,30 kB a 6,07 kB.',
      visual: 'config-sandbox',
    },
    {
      text: 'Si guardas vite.config.js con npm run dev en marcha, Vite lo detecta y reinicia el servidor solo: «vite.config.js changed, restarting server...». Pruébalo en el reto con el servidor encendido.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 27, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 28,
    run: [{ type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L28 }],
  },
  demo: { type: 'visual', visual: 'config-sandbox' },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      'Haz que el servidor de desarrollo use el puerto 3000: añade server: { port: 3000 } a vite.config.js, sin quitar base ni los plugins. Después ejecuta npm run dev y mira la URL.',
    validator:
      'matches:\\bserver\\s*:\\s*\\{[^}]*\\bport\\s*:\\s*3000\\b && matches:\\bbase\\s*:\\s*[\'"]/mi-web/[\'"] && contains:imagetools()',
    hints: [
      'Es una opción nueva dentro del objeto de defineConfig, al mismo nivel que base y plugins.',
      'server es un objeto: server: { … }. Dentro va port con un número, sin comillas.',
      "Debajo de base: '/mi-web/', añade:\n  server: {\n    port: 3000,\n  },",
    ],
    solution: {
      explanation:
        'Ejecuta npm run dev: la URL es http://localhost:3000/mi-web/. Si el servidor ya estaba en marcha, al guardar se reinicia solo con el puerto nuevo.',
      actions: [{ type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L28 }],
    },
  },
  verification: [
    {
      question: "Con base: '/mi-web/' y server: { port: 3000 }, ¿qué URL muestra npm run dev?",
      options: [
        'http://localhost:5173/mi-web/',
        'http://localhost:3000/mi-web/',
        'http://localhost:3000/',
      ],
      answer: 1,
      explanation:
        'El puerto sale de server.port y la ruta, de base. Es la salida real de Vite 8.4.1 con tu proyecto.',
      hints: [
        'Hay dos opciones en juego.',
        'El puerto va después de localhost:.',
        'base sigue ahí.',
      ],
    },
    {
      question: '¿Y npm run preview, después de npm run build?',
      options: [
        'http://localhost:3000/mi-web/: usa el mismo puerto que dev',
        'No arranca: hay que cambiar también el puerto de preview',
        'http://localhost:4173/mi-web/: preview tiene su propia opción, preview.port',
      ],
      answer: 2,
      explanation:
        'server solo afecta a npm run dev. Para cambiar el de preview se usa preview: { port: … }.',
      hints: [
        'Vuelve al paso 3.',
        'server es el servidor de desarrollo.',
        'preview tiene su puerto por defecto.',
      ],
    },
    {
      question: '¿Qué pasa con build: { minify: false }?',
      options: [
        'dist/ tiene el código sin comprimir: el JS pasa de 3,30 kB a 6,07 kB',
        'El build falla',
        'Solo cambia el CSS',
      ],
      answer: 0,
      explanation:
        'Sirve para leer el resultado, no para publicarlo. También deja sin minificar el CSS (1,18 kB en lugar de 0,89 kB).',
      hints: ['Prueba en la visual.', 'minify significa comprimir.', 'Mira los kB del JS.'],
    },
  ],
  presenter: {
    keyIdea:
      'vite.config.js reúne las decisiones del proyecto; lo que no escribes toma su valor por defecto.',
    liveDemo:
      'Con npm run dev en marcha, cambia server.port a 3000 y guarda: la terminal muestra el reinicio y la URL nueva. En la visual, desactiva minify y compara los kB.',
    commonMistake:
      'Escribir port fuera de server, o como texto ("3000"). También pensar que server.port cambia el puerto de preview.',
    minutes: 12,
  },
  unlocks: 29,
}
