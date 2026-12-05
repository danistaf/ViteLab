import type { Lesson } from '../../engine/types'

/**
 * Lección 12 · Despliegue manual
 *
 * Hechos usados:
 * - Una web de Vite se publica subiendo el resultado del build (dist/) a un hosting estático.
 * - vite preview sirve para comprobarlo antes de publicarlo (vite.dev/guide/static-deploy).
 *
 * Empieza con dist/ del build de la lección 8: no incluye el menú de la lección 11.
 */
export const lesson12: Lesson = {
  id: 12,
  phase: 5,
  title: 'Despliegue manual',
  track: 'core',
  objective:
    'Saber qué hay que publicar de un proyecto de Vite (el contenido de dist/) y preparar una versión al día antes de subirla.',
  steps: [
    {
      text: 'Publicar es copiar tu web a un servidor que la entregue por internet. En un proyecto de Vite eso es el resultado del build: el contenido de dist/. Nada más.',
      visual: 'deploy-upload',
    },
    {
      text: 'Prueba qué pasaría si subieras otra cosa. El navegador no sabe procesar tu código fuente: eso lo hace Vite al construir dist/.',
      visual: 'deploy-upload',
    },
    {
      text: 'Hay hostings estáticos gratuitos como GitHub Pages, Netlify o Cloudflare Pages. Un despliegue manual siempre sigue tres pasos: npm run build, comprobar con npm run preview y subir el contenido de dist/.',
    },
    {
      text: 'Tu dist/ es del build de la lección 8 y no tiene el menú. Vuelve a mirar el comprobador: antes de subir hay que regenerarlo. Hazlo en la terminal.',
      visual: 'deploy-upload',
    },
  ],
  startState: { from: 'lesson-end', lesson: 11 },
  endState: {
    from: 'lesson-start',
    lesson: 12,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: { type: 'terminal', commands: ['npm run build', 'npm run preview'] },
  challenge: {
    type: 'terminal',
    prompt:
      'Prepara una versión para publicar que incluya el menú: genera dist/ de nuevo y compruébala con la vista previa de producción.',
    expected: ['npm run build', 'npm run preview'],
    hints: [
      'Lo que se publica es dist/. ¿Está al día?',
      'Primero se construye y después se comprueba en local.',
      'npm run build y después npm run preview.',
    ],
    solution: {
      explanation:
        'npm run build regenera dist/ con el menú y npm run preview la sirve tal como la verá quien visite la web. Ya se puede subir su contenido al hosting.',
      actions: [
        { type: 'command', input: 'npm run build' },
        { type: 'command', input: 'npm run preview' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué subes a un hosting estático para publicar una web hecha con Vite?',
      options: ['La carpeta src/', 'Todo el proyecto, con node_modules/', 'El contenido de dist/'],
      answer: 2,
      explanation:
        'dist/ es la web construida y lista para producción. El código fuente y las dependencias no hacen falta en el servidor.',
      hints: [
        'Vuelve al comprobador del paso 1.',
        '¿Qué carpeta genera npm run build?',
        'Es la carpeta que está en .gitignore.',
      ],
    },
    {
      question:
        'Publicas dist/ y después cambias un color en style.css. ¿Se ve en la web publicada?',
      options: [
        'No: hay que volver a hacer build y subir dist/ otra vez',
        'Sí, al momento, como con HMR',
        'Sí, al día siguiente',
      ],
      answer: 0,
      explanation:
        'La web publicada es una copia de dist/. Cada cambio necesita un build nuevo y otra subida. La lección 14 lo automatiza.',
      hints: [
        '¿Qué copia hay en el servidor?',
        'El HMR solo existe en npm run dev.',
        'Recuerda la rutina de la lección 8.',
      ],
    },
    {
      question: '¿Por qué no funciona subir la carpeta del proyecto tal cual?',
      options: [
        'Porque los hostings no admiten archivos .js',
        'Porque el navegador no entiende el código sin procesar, como importar un CSS desde JavaScript',
        'Porque falta Git',
      ],
      answer: 1,
      explanation:
        'Vite transforma el código al construir dist/. Sin ese paso, cosas como import "../css/style.css" hacen fallar el JavaScript en el navegador.',
      hints: [
        'Prueba la primera opción del comprobador.',
        '¿Quién procesa import "../css/style.css"?',
        'En producción no hay servidor de Vite.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Se publica dist/, nunca el código fuente. Rutina: build, preview y subir; cada cambio necesita repetirla.',
    liveDemo:
      'En el comprobador, elige las tres opciones y comenta por qué falla cada una. Si tienes una cuenta en un hosting con subida por arrastre, arrastra dist/ en directo.',
    commonMistake:
      'Subir la carpeta del proyecto o un dist/ antiguo, o subir la carpeta dist en lugar de su contenido.',
    minutes: 8,
  },
  unlocks: 13,
}
