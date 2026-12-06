import { MAIN_JS_L24, MAIN_JS_L24_URL } from '../../content/courseJs'
import { PORTADA, PORTADA_PATH } from '../../content/imageData'
import type { Lesson } from '../../engine/types'
import { COURSE_ACCENT, MENU_CSS_SUPPORTS, PORTADA_CSS, courseStyleCss } from '../shared/projects'

/** style.css al final de la fase 7 (lección 19) más la regla de la portada */
export const STYLE_L24 = courseStyleCss(COURSE_ACCENT) + MENU_CSS_SUPPORTS + PORTADA_CSS

/**
 * Lección 24 · Gestión de imágenes
 *
 * Hechos usados (vite.dev/guide/assets y builds reales de Vite 8.4.1, base '/mi-web/',
 * 6 dic 2026):
 * - import portada from './portada.jpg' devuelve la URL final: /mi-web/assets/portada-….jpg.
 * - new URL('./portada.jpg', import.meta.url) también la procesa (index-….js 3,08 kB frente
 *   a 3,05 kB con import) y no suma un módulo (8 en lugar de 9).
 * - public/ se copia tal cual a dist/, sin hash. Las importadas de menos de 4 KiB se incrustan.
 * - Vite no optimiza las imágenes: portada.jpg pesa lo mismo en dist/ (260,04 kB).
 */
export const lesson24: Lesson = {
  id: 24,
  phase: 8,
  title: 'Gestión de imágenes',
  track: 'core',
  objective:
    'Saber dónde guardar cada imagen (src/ o public/) y cómo usarla desde el código para que Vite la procese.',
  steps: [
    {
      text: 'Tu proyecto tiene una foto nueva, src/assets/images/portada.jpg (1600 × 900 px, 260 kB), y una regla .portada en style.css. Falta mostrarla en la página.',
      visual: 'image-sources',
    },
    {
      text: "Desde JavaScript, una imagen se importa como un módulo: import portada from '../assets/images/portada.jpg'. La variable portada no es la imagen, sino su URL. En dev es /mi-web/src/assets/images/portada.jpg; en el build, /mi-web/assets/portada-….jpg, con hash.",
    },
    {
      text: 'Las imágenes de public/ (como favicon.svg) se copian a dist/ con el mismo nombre y sin hash. Úsalas con ruta absoluta (/favicon.svg) y solo cuando el nombre tenga que ser fijo. Lo demás va en src/, para que Vite lo controle.',
      visual: 'image-sources',
    },
    {
      text: "Otra forma sin import: new URL('../assets/images/portada.jpg', import.meta.url).href. Vite la procesa igual. Ojo: Vite no optimiza imágenes. portada.jpg pesa lo mismo en dist/; las de menos de 4 KiB se incrustan en el código.",
      visual: 'image-sources',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 23,
    patch: {
      add: {
        [PORTADA_PATH]: PORTADA,
        'src/css/style.css': { kind: 'text', content: STYLE_L24 },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 24,
    run: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L24 }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Con import', filename: 'src/js/main.js', content: MAIN_JS_L24 },
    right: {
      label: 'Con new URL()',
      filename: 'src/js/main.js',
      content: MAIN_JS_L24_URL,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Muestra la foto al principio de la página: importa portada.jpg en main.js y añade como primera línea de la plantilla <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />.',
    validator:
      'matches:^\\s*import\\s+([\\w$]+)\\s+from\\s+[\'"]\\.\\./assets/images/portada\\.jpg[\'"][\\s\\S]*<img[^>]*\\bsrc="\\$\\{\\1\\}" && matches:<img[^>]*\\balt="[^"]+" && reachable:src/assets/images/portada.jpg',
    hints: [
      "Arriba, junto a los otros import: import portada from '../assets/images/portada.jpg'. La ruta es relativa a src/js/.",
      'La plantilla es el texto entre comillas invertidas de #app. La imagen va antes del <h2>.',
      'En el atributo src va la variable: src="${portada}". No escribas la ruta del archivo: el build le cambia el nombre.',
    ],
    solution: {
      explanation:
        'La foto aparece en la vista previa. Ejecuta npm run build: dist/assets/ tiene portada-….jpg y el JS usa esa URL con la base /mi-web/.',
      actions: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L24 }],
    },
  },
  verification: [
    {
      question: "¿Qué guarda la variable portada después de import portada from '…/portada.jpg'?",
      options: [
        'Los bytes de la imagen',
        'La URL final de la imagen (con hash en el build)',
        'Un elemento <img> ya creado',
      ],
      answer: 1,
      explanation:
        'Por eso se usa en src="${portada}": Vite pone la ruta correcta en dev y en el build.',
      hints: ['Vuelve al paso 2.', 'Mira la visual después del build.', 'Es un texto.'],
    },
    {
      question: '¿Cuándo tiene sentido guardar una imagen en public/?',
      options: [
        'Cuando su nombre tiene que ser fijo, como favicon.svg o robots.txt',
        'Siempre: así carga más rápido',
        'Cuando pesa mucho',
      ],
      answer: 0,
      explanation:
        'public/ se copia tal cual, sin hash. El resto va en src/ para que Vite le ponga hash y la incruste si es pequeña.',
      hints: [
        'Vuelve al paso 3.',
        '¿Lleva hash favicon.svg en dist/?',
        'Piensa en nombres que no pueden cambiar.',
      ],
    },
    {
      question: 'Después de npm run build, ¿cuánto pesa portada.jpg en dist/assets/?',
      options: [
        'Lo mismo que el original: 260,04 kB',
        'Menos de la mitad',
        'Más, porque lleva hash',
      ],
      answer: 0,
      explanation:
        'Vite no optimiza imágenes: las copia con hash. Para reducirlas hace falta un plugin (lección 25).',
      hints: ['Vuelve al paso 4.', 'Mira la salida del build.', 'Vite copia, no comprime.'],
    },
  ],
  presenter: {
    keyIdea:
      'Las imágenes de src/ se importan y Vite les pone hash; public/ se copia tal cual. Vite no las optimiza.',
    liveDemo:
      'Haz el reto, enseña la foto en la vista previa y ejecuta npm run build. En la visual, compara portada.jpg (con hash) con favicon.svg (sin hash).',
    commonMistake:
      'Escribir src="/src/assets/images/portada.jpg" en la plantilla: funciona en dev pero falla al publicar, porque esa ruta no existe en dist/.',
    minutes: 10,
  },
  unlocks: 25,
}
