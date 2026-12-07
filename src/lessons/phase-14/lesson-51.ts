import { VITE_CONFIG_L51 } from '../../content/perfFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 51 · Compresión Gzip y Brotli
 *
 * Parte del final de la lección 50 (rama avanzada que sale de la 45).
 *
 * Hechos usados (capturas reales del 7 dic 2026 en scratch cap14; README del plugin):
 * - npm install -D vite-plugin-compression2: «added 2 packages» (2.5.4, con tar-mini).
 * - compression() sin opciones escribe .gz (gzip nivel 9) y .br (Brotli calidad 11) de los
 *   .html, .css, .js y .svg de dist/; las imágenes no. Si el resultado no es más pequeño, no lo
 *   escribe: servicios-….js (107 bytes) no tiene .gz (127 bytes), pero sí .br (97).
 * - Los archivos del bundle salen en el informe de Vite; favicon.svg (public/) sale al final.
 * - La columna gzip del informe es una estimación de Vite: no escribe ningún archivo.
 * - GitHub Pages (curl a pages.github.com): con Accept-Encoding: gzip responde comprimido con
 *   gzip; con solo br no comprime. No usa los .gz ni los .br de dist/.
 * - vite preview responde sin comprimir (capturado).
 */
export const lesson51: Lesson = {
  id: 51,
  phase: 14,
  title: 'Compresión Gzip y Brotli',
  track: 'advanced',
  objective:
    'Entender cómo se comprimen los archivos de texto al servirlos y generar versiones .gz y .br en el build con vite-plugin-compression2.',
  steps: [
    {
      text: 'HTML, CSS y JavaScript son texto, y el texto se repite mucho: etiquetas, nombres de clases, palabras clave. Un compresor sustituye esas repeticiones por referencias y el archivo viaja mucho más ligero. El navegador lo descomprime al recibirlo.',
    },
    {
      text: 'Gzip es el formato de siempre: lo entienden todos los navegadores y servidores. Brotli es más moderno y comprime más: en el proyecto del curso, sus archivos pesan entre un 14 y un 31 % menos que los de gzip. El navegador avisa de lo que entiende con la cabecera Accept-Encoding y el servidor responde con Content-Encoding.',
      visual: 'compression-sizes',
    },
    {
      text: 'Fíjate en el informe de npm run build: la columna «gzip:» es lo que pesaría cada archivo comprimido. Es solo una estimación de Vite: en dist/ no aparece ningún archivo comprimido. Normalmente comprime el servidor, en cada petición.',
      visual: 'compression-sizes',
    },
    {
      text: 'También se puede comprimir una sola vez, en el build: vite-plugin-compression2 escribe junto a cada archivo su versión .gz y .br. Instálalo con npm install -D vite-plugin-compression2 y añade compression() a la lista plugins de vite.config.js.',
    },
    {
      text: 'Haz npm run build. En el informe aparecen los .gz y los .br, y al final los de public/ (favicon.svg). Si el comprimido no es más pequeño que el original, el plugin no lo escribe: le pasa a servicios.js con gzip. Las imágenes no se comprimen: JPG, PNG y WebP ya están comprimidas.',
      visual: 'compression-sizes',
    },
    {
      text: 'Ojo: los archivos .gz y .br solo sirven si el servidor sabe usarlos (nginx con gzip_static, por ejemplo). GitHub Pages comprime él mismo con gzip en cada respuesta y no sirve Brotli, así que allí estos archivos no se usan. La visual lo enseña con sus cabeceras reales.',
      visual: 'compression-sizes',
    },
  ],
  startState: { from: 'lesson-end', lesson: 50, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 51,
    run: [
      { type: 'command', input: 'npm install -D vite-plugin-compression2' },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L51 },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: { type: 'visual', visual: 'compression-sizes' },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      'Instala vite-plugin-compression2, añade compression() a los plugins de vite.config.js y haz un build. En dist/ tienen que aparecer index.html.gz e index.html.br.',
    validator:
      'installed:vite-plugin-compression2 && compression && compressed:gzip && compressed:br',
    hints: [
      'npm install -D vite-plugin-compression2',
      "Arriba: import { compression } from 'vite-plugin-compression2'. En plugins, después de ViteImageOptimizer(...): compression(),",
      'Guarda y ejecuta npm run build. Mira dist/ en el árbol de archivos.',
    ],
    solution: {
      explanation:
        'Con compression() sin opciones, el build escribe un .gz y un .br de cada HTML, CSS, JS y SVG, salvo los que no ganan nada al comprimirse.',
      actions: [
        { type: 'command', input: 'npm install -D vite-plugin-compression2' },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L51 },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué es la columna «gzip:» del informe de vite build?',
      options: [
        'El peso estimado del archivo comprimido con gzip; Vite no escribe ningún .gz',
        'El tamaño del .gz que Vite deja en dist/',
        'Lo que tarda en descargarse',
      ],
      answer: 0,
      explanation:
        'Es una estimación para que sepas cuánto viajará el archivo. Para tener los .gz en dist/ hace falta un plugin.',
      hints: ['Vuelve al paso 3.', 'Mira dist/ antes de instalar el plugin.', '¿Hay algún .gz?'],
    },
    {
      question: '¿Por qué el plugin no comprime portada.jpg?',
      options: [
        'Porque pesa demasiado',
        'Porque JPG, PNG y WebP ya son formatos comprimidos y no ganarían casi nada',
        'Porque Brotli no admite imágenes',
      ],
      answer: 1,
      explanation:
        'Por defecto solo comprime texto: .html, .css, .js, .svg, .json… Una imagen JPG ya está comprimida a su manera.',
      hints: ['Vuelve al paso 5.', '¿Qué tienen en común los archivos comprimidos?', 'Texto.'],
    },
    {
      question: 'Publicas en GitHub Pages con los .br en dist/. ¿Qué recibe el navegador?',
      options: [
        'El .br, porque es más pequeño',
        'El archivo original comprimido con gzip por GitHub Pages en ese momento',
        'Un error 404',
      ],
      answer: 1,
      explanation:
        'GitHub Pages comprime con gzip al responder y no sirve Brotli. Los .gz y .br de dist/ solo los usan servidores configurados para ello.',
      hints: ['Vuelve al paso 6.', 'Mira las cabeceras reales en la visual.', 'Content-Encoding.'],
    },
  ],
  presenter: {
    keyIdea:
      'El texto viaja comprimido. Normalmente comprime el servidor; el plugin lo hace una vez en el build para servidores que sepan aprovecharlo.',
    liveDemo:
      'Enseña la columna gzip del informe, instala el plugin, haz el build y compara en la visual original, gzip y Brotli. Termina con las cabeceras reales de GitHub Pages.',
    commonMistake:
      'Creer que los .br de dist/ aceleran la web en cualquier servidor, o intentar comprimir imágenes JPG o WebP con gzip.',
    minutes: 20,
  },
  unlocks: 52,
}
