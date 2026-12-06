import type { Lesson } from '../../engine/types'
import { SERVICIOS_MAIN_JS, SERVICIOS_SCSS, SERVICIOS_SCSS_VARIABLE } from '../shared/projects'

/**
 * Lección 17 · Sass (opcional)
 *
 * Hechos usados (vite.dev/guide/features, Vite 8.4.1, 5 dic 2026):
 * - Vite admite .scss y .sass sin plugins, pero hay que instalar el preprocesador:
 *   npm add -D sass-embedded (recomendado) o sass si la plataforma no lo admite.
 * - Sin instalarlo, Vite da: Preprocessor dependency "sass-embedded" not found…
 *
 * Es opcional: la lección 18 parte del final de la 16, no de esta.
 */
export const lesson17: Lesson = {
  id: 17,
  phase: 6,
  title: 'Sass',
  track: 'core',
  optional: true,
  objective:
    'Usar Sass en un proyecto de Vite: instalar el compilador y aprovechar una variable para no repetir un color.',
  steps: [
    {
      text: 'Sass es un lenguaje que amplía CSS con variables, anidamiento y mixins (bloques de estilos reutilizables). El navegador no lo entiende: hay que compilarlo a CSS. Vite lo hace solo al importar un archivo .scss.',
    },
    {
      text: 'Tu main.js ya importa src/css/servicios.scss para pintar tres tarjetas de servicios. Pero la vista previa da un error: Vite necesita el compilador de Sass y no está instalado.',
      visual: 'sass-compile',
    },
    {
      text: 'La documentación de Vite recomienda npm install -D sass-embedded (o sass si tu sistema no admite el primero). Instálalo y arranca npm run dev: verás el CSS que genera Sass, con el anidamiento ya resuelto.',
      visual: 'sass-compile',
    },
    {
      text: 'El color #c2410c se repite tres veces. Con una variable, $acento: #c2410c;, lo escribes una vez y lo usas donde quieras. Hoy CSS también tiene variables (--color-acento) y anidamiento propios; por eso Sass es opcional.',
      visual: 'sass-compile',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 16,
    patch: {
      add: {
        'src/js/main.js': { kind: 'text', content: SERVICIOS_MAIN_JS },
        'src/css/servicios.scss': { kind: 'text', content: SERVICIOS_SCSS },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 17,
    run: [
      { type: 'command', input: 'npm install -D sass-embedded' },
      { type: 'write', path: 'src/css/servicios.scss', content: SERVICIOS_SCSS_VARIABLE },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Sin variable', filename: 'src/css/servicios.scss', content: SERVICIOS_SCSS },
    right: {
      label: 'Con $acento',
      filename: 'src/css/servicios.scss',
      content: SERVICIOS_SCSS_VARIABLE,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/css/servicios.scss',
    prompt:
      'Instala Sass para que la vista previa funcione y, en servicios.scss, guarda #c2410c en una variable $acento para escribirlo una sola vez.',
    validator:
      'installed:sass-embedded && matches:\\$acento\\s*:\\s*#c2410c && once:#c2410c && dev-css-contains:.servicios .servicio h3',
    hints: [
      'Primero la terminal: npm install -D sass-embedded.',
      'Al principio del archivo, fuera de las llaves: $acento: #c2410c;',
      'Sustituye las otras apariciones de #c2410c por $acento, también la de rgba(#c2410c, 0.1).',
    ],
    solution: {
      explanation:
        'Con sass-embedded instalado, Vite compila servicios.scss. La variable $acento guarda el color una vez y Sass la sustituye en el borde, el título y el fondo al pasar el ratón.',
      actions: [
        { type: 'command', input: 'npm install -D sass-embedded' },
        { type: 'write', path: 'src/css/servicios.scss', content: SERVICIOS_SCSS_VARIABLE },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué recibe el navegador cuando importas un archivo .scss en Vite?',
      options: [
        'El archivo .scss tal cual',
        'CSS normal, compilado por Sass',
        'Un archivo JavaScript sin estilos',
      ],
      answer: 1,
      explanation: 'El navegador solo entiende CSS. Sass lo genera a partir del .scss.',
      hints: [
        'Mira la parte derecha de la visual.',
        '¿El navegador entiende $acento?',
        'Compilar es traducir.',
      ],
    },
    {
      question:
        'Vite dice: Preprocessor dependency "sass-embedded" not found. Did you install it? ¿Qué haces?',
      options: [
        'npm install -D sass-embedded',
        'Renombrar el archivo a .css',
        'Borrar node_modules/',
      ],
      answer: 0,
      explanation: 'El mensaje lo dice: falta instalar el compilador de Sass.',
      hints: [
        'Lee el final del mensaje.',
        'Falta un paquete.',
        'Se instala como dependencia de desarrollo.',
      ],
    },
    {
      question: '¿Qué ganas con $acento?',
      options: [
        'La web carga más rápido',
        'Que funcione en Internet Explorer',
        'Cambiar el color en un solo sitio',
      ],
      answer: 2,
      explanation: 'El CSS generado es el mismo; el beneficio es al mantener el código.',
      hints: [
        'Compara el CSS generado antes y después.',
        '¿Cuántas veces escribes el color?',
        'Piensa en un cambio de marca.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Vite compila Sass sin configuración: solo hay que instalar sass-embedded. Hoy CSS tiene variables y anidamiento propios, así que Sass es opcional.',
    liveDemo:
      'Abre la vista previa con el error, lee el mensaje en voz alta e instala sass-embedded. Después crea $acento y enseña que el CSS generado no cambia.',
    commonMistake:
      'Poner la variable dentro de una regla (solo existe dentro de ella), olvidar el punto y coma o instalar sass sin -D.',
    minutes: 10,
  },
  unlocks: 18,
}
