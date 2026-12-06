import { MAIN_JS_L26, MAIN_JS_L27 } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'

/**
 * Lección 27 · Imágenes responsive
 *
 * Hechos usados (README de vite-imagetools 12.0.2, MDN «Responsive images» y builds reales
 * de Vite 8.4.1, 6 dic 2026):
 * - ?w=480;960;1600&format=webp&as=srcset genera tres WebP (2,88 kB, 7,09 kB y 54,69 kB) y
 *   devuelve el texto del srcset: "…480w, …960w, …1600w". La de 1600 es la misma de la lección 26.
 * - sizes indica cuánto ocupa la imagen: (min-width: 48rem) 48rem, 100vw. Con eso y la
 *   densidad de píxeles, el navegador elige el candidato.
 */
export const lesson27: Lesson = {
  id: 27,
  phase: 8,
  title: 'Imágenes responsive',
  track: 'core',
  objective:
    'Generar la foto en varios anchos y dejar que cada navegador descargue solo la que necesita, con srcset y sizes.',
  steps: [
    {
      text: 'Un móvil de 390 px de ancho no necesita una foto de 1600 px. Si se la mandas, descarga 54,69 kB para enseñar una imagen pequeña.',
      visual: 'srcset-picker',
    },
    {
      text: 'srcset da al navegador varias versiones con su ancho real: "portada-480.webp 480w, portada-960.webp 960w…". Escribirlo a mano con nombres con hash es imposible; vite-imagetools lo genera: ?w=480;960;1600&format=webp&as=srcset.',
    },
    {
      text: 'sizes dice cuánto ocupará la imagen en pantalla, antes de que cargue el CSS: (min-width: 48rem) 48rem, 100vw significa «48rem en pantallas anchas; si no, todo el ancho». En tu proyecto, el contenido no pasa de 48rem.',
    },
    {
      text: 'Con sizes y la densidad de píxeles (un móvil suele tener 2x o 3x), el navegador calcula los píxeles que necesita y elige el candidato. Mueve la ventana de la visual y cambia la densidad.',
      visual: 'srcset-picker',
    },
  ],
  startState: { from: 'lesson-end', lesson: 26, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 27,
    run: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L27 }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Una sola WebP', filename: 'src/js/main.js', content: MAIN_JS_L26 },
    right: { label: 'srcset con tres anchos', filename: 'src/js/main.js', content: MAIN_JS_L27 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Genera la WebP en 480, 960 y 1600 px: cambia la consulta del import a ?w=480;960;1600&format=webp&as=srcset y añade al <source> sizes="(min-width: 48rem) 48rem, 100vw".',
    validator:
      'matches:portada\\.jpg\\?[^\'"]*\\bw=480;960;1600\\b && matches:portada\\.jpg\\?[^\'"]*\\bformat=webp && matches:portada\\.jpg\\?[^\'"]*\\bas=srcset && matches:<source[^>]*\\bsizes="[^"]*48rem[^"]*100vw" && matches:<source[^>]*\\bsrcset="\\$\\{[\\w$]+\\}"',
    hints: [
      'Solo cambia el final del import: lo que va después de portada.jpg.',
      "La consulta completa: '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'. Los anchos van separados por punto y coma.",
      'En el <source>, después de srcset="${portadaWebp}": sizes="(min-width: 48rem) 48rem, 100vw"',
    ],
    solution: {
      explanation:
        'Ejecuta npm run build: hay tres portada-….webp (2,88 kB, 7,09 kB y 54,69 kB). Un móvil de 390 px a 2x descarga la de 960: 7,09 kB en lugar de 54,69.',
      actions: [{ type: 'write', path: 'src/js/main.js', content: MAIN_JS_L27 }],
    },
  },
  verification: [
    {
      question: '¿Qué guarda portadaWebp con la consulta as=srcset?',
      options: [
        'La URL de la imagen más grande',
        'Un texto con cada URL y su ancho: "…480w, …960w, …1600w"',
        'Un elemento <picture>',
      ],
      answer: 1,
      explanation:
        'Es justo el formato que espera el atributo srcset, con los nombres con hash del build.',
      hints: ['Vuelve al paso 2.', 'La w significa ancho.', 'Va dentro de srcset="…".'],
    },
    {
      question: 'Pantalla de 390 px de ancho y densidad 2x. ¿Qué candidato elige el navegador?',
      options: ['480w', '960w', '1600w'],
      answer: 1,
      explanation:
        'La imagen ocupa 390 px × 2 = 780 píxeles reales. El más pequeño que llega es 960w.',
      hints: [
        'Prueba en la visual.',
        'Multiplica ancho por densidad.',
        'Busca el primero que lo supera.',
      ],
    },
    {
      question: '¿Para qué sirve sizes?',
      options: [
        'Para decir cuánto ocupará la imagen en pantalla, antes de que llegue el CSS',
        'Para redimensionar la imagen en el build',
        'Para elegir el formato',
      ],
      answer: 0,
      explanation:
        'El navegador elige qué descargar muy pronto, sin esperar al CSS. Sin sizes supone que la imagen ocupa todo el ancho (100vw).',
      hints: ['Vuelve al paso 3.', 'Habla de ancho en pantalla.', 'Usa unidades como vw o rem.'],
    },
  ],
  presenter: {
    keyIdea:
      'srcset ofrece varios anchos y sizes dice cuánto ocupa la imagen: el navegador descarga solo lo que necesita.',
    liveDemo:
      'En la visual, pon 390 px y cambia la densidad entre 1x, 2x y 3x. Haz el reto, ejecuta npm run build y enseña las tres WebP en dist/assets/.',
    commonMistake:
      'Olvidar sizes: el navegador supone 100vw y, en pantallas anchas, descarga una imagen mayor de la necesaria.',
    minutes: 12,
  },
  unlocks: 28,
}
