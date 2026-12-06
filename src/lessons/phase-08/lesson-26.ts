import { MAIN_JS_L24, MAIN_JS_L26 } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'
import { VITE_CONFIG_IMAGETOOLS } from '../shared/projects'

const INSTALL = 'npm install -D vite-imagetools'

/**
 * Lección 26 · WebP y AVIF
 *
 * Hechos usados (README de vite-imagetools 12.0.2, MDN <picture> y builds reales de Vite 8.4.1
 * con sharp 0.35.6, 6 dic 2026):
 * - import x from './foto.jpg?format=webp' genera portada-….webp (54,69 kB, calidad 80 por
 *   defecto) y devuelve su URL. Sin el plugin, la consulta no hace nada: devuelve el JPEG.
 * - La misma foto a 1600 px: JPEG 75 = 75,95 kB; WebP 75 = 28,67 kB; AVIF 50 = 13,08 kB.
 * - <picture> con <source type="image/webp">: el navegador usa la primera fuente que entiende
 *   y, si no, el <img>.
 * - vite-plugin-image-optimizer re-comprime las WebP sin pérdida y las deja como estaban
 *   (skipped), porque pesarían más.
 */
export const lesson26: Lesson = {
  id: 26,
  phase: 8,
  title: 'WebP y AVIF',
  track: 'core',
  objective:
    'Servir la foto en un formato moderno (WebP) con un JPEG de respaldo, generado por Vite al construir.',
  steps: [
    {
      text: 'JPEG y PNG tienen décadas. WebP y AVIF comprimen mejor: la misma foto pesa menos con un aspecto parecido. Prueba la visual: el recorte es real, en cada formato y calidad.',
      visual: 'format-compare',
    },
    {
      text: `No hace falta convertir las fotos a mano. vite-imagetools añade a Vite consultas en el import: import portadaWebp from '../assets/images/portada.jpg?format=webp' genera portada-….webp al construir. Se instala con ${INSTALL} y se añade a plugins: imagetools().`,
    },
    {
      text: 'Para no dejar fuera a ningún navegador se usa <picture>: un <source type="image/webp"> con la versión WebP y, dentro, el <img> de siempre. Cada navegador toma la primera fuente que entiende; si no entiende ninguna, el <img>.',
    },
    {
      text: 'AVIF suele pesar aún menos, pero tarda más en generarse y su escala de calidad es distinta: compara a la vista. Sin imagetools, la consulta ?format=webp no hace nada y devuelve el JPEG.',
      visual: 'format-compare',
    },
  ],
  startState: { from: 'lesson-end', lesson: 25, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 26,
    run: [
      { type: 'command', input: INSTALL },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_IMAGETOOLS },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L26 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Solo JPEG', filename: 'src/js/main.js', content: MAIN_JS_L24 },
    right: { label: 'WebP con respaldo', filename: 'src/js/main.js', content: MAIN_JS_L26 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Sirve la portada en WebP con el JPEG de respaldo: instala vite-imagetools, añade imagetools() a plugins en vite.config.js, importa portada.jpg?format=webp como portadaWebp y envuelve el <img> en un <picture> con <source srcset="${portadaWebp}" type="image/webp" />.',
    validator:
      'installed:vite-imagetools && file-matches:vite.config.js::^\\s*import\\s*\\{\\s*imagetools\\s*\\}\\s*from\\s*[\'"]vite-imagetools[\'"] && file-matches:vite.config.js::plugins\\s*:\\s*\\[[^\\]]*\\bimagetools\\s*\\(\\s*\\) && matches:^\\s*import\\s+([\\w$]+)\\s+from\\s+[\'"]\\.\\./assets/images/portada\\.jpg\\?format=webp[\'"][\\s\\S]*<source[^>]*\\bsrcset="\\$\\{\\1\\}" && matches:<source[^>]*\\btype="image/webp" && matches:<picture>[\\s\\S]*<source[\\s\\S]*<img[\\s\\S]*</picture>',
    hints: [
      `Terminal: ${INSTALL}. Después, en vite.config.js: import { imagetools } from 'vite-imagetools' y plugins: [imagetools(), ViteImageOptimizer(…)].`,
      "En main.js, debajo del import de la portada: import portadaWebp from '../assets/images/portada.jpg?format=webp'",
      'En la plantilla: <picture>, dentro <source srcset="${portadaWebp}" type="image/webp" />, después tu <img> y cierra con </picture>.',
    ],
    solution: {
      explanation:
        'Ejecuta npm run build: aparece portada-….webp (54,69 kB) junto al JPEG (75,95 kB). Los navegadores actuales descargan solo la WebP.',
      actions: [
        { type: 'command', input: INSTALL },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_IMAGETOOLS },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L26 },
      ],
    },
  },
  verification: [
    {
      question: 'En <picture>, ¿qué hace un navegador que no entiende WebP?',
      options: [
        'Muestra la imagen rota',
        'Ignora el <source> y usa el <img> de dentro',
        'Convierte la WebP a JPEG',
      ],
      answer: 1,
      explanation: 'El <img> es el respaldo y además lleva el alt, el tamaño y la clase.',
      hints: [
        'Vuelve al paso 3.',
        'type="image/webp" sirve para decidir.',
        'El <img> siempre va dentro.',
      ],
    },
    {
      question:
        "¿Qué devuelve import portadaWebp from '…/portada.jpg?format=webp' sin vite-imagetools?",
      options: [
        'Un error de build',
        'La URL de una WebP',
        'La URL del JPEG original: la consulta no hace nada',
      ],
      answer: 2,
      explanation: 'Vite no convierte formatos. Es el plugin el que entiende ?format=webp.',
      hints: [
        'Vuelve al paso 4.',
        '¿Quién genera la WebP?',
        'Sin plugin, Vite trata la ruta como siempre.',
      ],
    },
    {
      question:
        'En la visual, AVIF con calidad 75 pesa más que WebP con calidad 75. ¿Qué significa?',
      options: [
        'Que AVIF siempre es peor',
        'Que el número de calidad no equivale entre formatos: hay que comparar a la vista',
        'Que la visual está mal',
      ],
      answer: 1,
      explanation:
        'Cada formato tiene su escala. Por eso las calidades por defecto son distintas: 80 en WebP y 50 en AVIF.',
      hints: [
        'Vuelve al paso 4.',
        'Mira el disclaimer de la visual.',
        'Compara AVIF 50 con WebP 75.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'WebP y AVIF pesan menos que JPEG. Con vite-imagetools se generan al construir y <picture> deja el JPEG de respaldo.',
    liveDemo:
      'En la visual, compara los tres formatos a calidad 30: se ven los defectos de cada uno. Haz el reto y enseña portada-….webp en dist/assets/ tras el build.',
    commonMistake:
      'Poner la WebP directamente en el <img> sin respaldo, o escribir ?format=webp sin instalar ni configurar vite-imagetools.',
    minutes: 12,
  },
  unlocks: 27,
}
