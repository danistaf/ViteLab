import type { Lesson } from '../../engine/types'

/**
 * Lección 56 · Build optimizada
 *
 * Repaso del build del proyecto final con todo lo que aplica Vite. Parte del final de la 55.
 *
 * Hechos usados (build real de Vite 8.4.1, 6 dic 2026, con los plugins de la fase 8):
 * - 13 módulos; tres HTML, un CSS común, cuatro JS (tres entradas y utilidades-….js).
 * - contacto.js va dentro de contacto-….js: solo lo importa pagina-contacto.js.
 * - vite-plugin-image-optimizer: logo −66 % (6,07 → 2,09 kB) y portada −71 % (253,95 → 74,18 kB);
 *   las WebP de vite-imagetools se quedan como están («skipped»).
 */
export const lesson56: Lesson = {
  id: 56,
  phase: 15,
  title: 'Build optimizada',
  track: 'core',
  objective:
    'Leer el build del proyecto final y explicar qué ha optimizado Vite en cada archivo y qué descarga cada página.',
  steps: [
    {
      text: 'Ejecuta npm run build. Cada línea del informe es un archivo de dist/: tres páginas, un CSS, cuatro JS y las imágenes. Ninguno lo has escrito tal cual: Vite los ha transformado.',
      visual: 'build-audit',
    },
    {
      text: 'CSS y JS salen minificados y con un hash en el nombre (lecciones 7, 18 y 21). Lo que comparten las páginas (utilidades y el CSS) va en archivos comunes, y el código que no se usa desaparece (tree shaking).',
      visual: 'build-audit',
    },
    {
      text: 'Las imágenes pasan por vite-plugin-image-optimizer (el logo pierde un 66 %, la portada un 71 %) y vite-imagetools crea las WebP de tres anchos. favicon.svg viene de public/ y se copia sin hash.',
      visual: 'build-audit',
    },
    {
      text: 'Lo más importante para quien visita la web: al pasar de una página a otra solo se descarga lo nuevo (el HTML y su JS). Lo común ya está en la caché, porque su nombre no cambia mientras no cambie su contenido.',
      visual: 'build-audit',
    },
  ],
  startState: { from: 'lesson-end', lesson: 55, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 56,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: { type: 'visual', visual: 'build-audit' },
  challenge: {
    type: 'predict',
    prompt:
      'En la lección 23, contacto.js tenía su propio archivo en dist/ porque se cargaba con import(). Ahora lo importa pagina-contacto.js de forma normal.',
    question: '¿Dónde está ahora el código de contacto.js en dist/?',
    options: [
      'En su propio archivo, como antes: contacto.js nunca se mezcla con otro código',
      'Dentro de contacto-….js, el JS de entrada de contacto.html, junto a pagina-contacto.js',
      'En utilidades-….js, el JS común de las tres páginas',
    ],
    answer: 1,
    hints: [
      '¿Qué páginas usan contacto.js?',
      'Lo común es lo que usan varias páginas.',
      'Solo lo usa una página, y siempre.',
    ],
    solution: {
      explanation:
        'Solo contacto.html usa contacto.js, así que va en su JS de entrada. utilidades-….js tiene lo que comparten varias páginas. Se ha ejecutado npm run build: mira la tabla de la visual.',
      actions: [{ type: 'command', input: 'npm run build' }],
    },
  },
  verification: [
    {
      question: '¿Por qué los archivos de dist/assets/ llevan un hash en el nombre?',
      options: [
        'Para que el navegador los guarde en la caché sin miedo: si cambian, cambia el nombre',
        'Para que nadie pueda copiarlos',
        'Porque GitHub Pages lo exige',
      ],
      answer: 0,
      explanation:
        'Un archivo con el mismo nombre tiene el mismo contenido, así que el navegador puede reutilizarlo. Si cambias el código, el nombre nuevo obliga a descargarlo.',
      hints: ['Repasa la lección 7.', 'Piensa en la caché.', 'Nombre nuevo, archivo nuevo.'],
    },
    {
      question: '¿Por qué favicon.svg no lleva hash?',
      options: [
        'Porque es un SVG',
        'Porque está en public/: Vite lo copia tal cual con el mismo nombre',
        'Porque es demasiado pequeño',
      ],
      answer: 1,
      explanation:
        'Lo de public/ se copia sin cambiar el nombre, para poder enlazarlo con una ruta fija.',
      hints: ['Repasa la lección 24.', '¿En qué carpeta está?', 'public/ se copia tal cual.'],
    },
    {
      question:
        'Las WebP que crea vite-imagetools salen como «skipped» en el registro del optimizador. ¿Qué significa?',
      options: [
        'Que no se han generado',
        'Que el optimizador las hacía más pesadas y deja las de imagetools',
        'Que hay un error en el build',
      ],
      answer: 1,
      explanation:
        'El plugin compara pesos y se queda con el menor. Las WebP ya estaban comprimidas.',
      hints: ['Repasa la lección 26.', 'Mira los porcentajes del registro.', 'Se queda la menor.'],
    },
  ],
  presenter: {
    keyIdea:
      'El build no es solo copiar: minifica, pone hash, separa lo común, optimiza imágenes y hace que cada página descargue solo lo suyo.',
    liveDemo:
      'Recorre la tabla de la visual archivo por archivo y relaciona cada fila con su lección. Termina con la comparación de pesos al cambiar de página.',
    commonMistake:
      'Medir el peso de la web con npm run dev: en desarrollo nada está minificado ni agrupado.',
    minutes: 15,
  },
  unlocks: 57,
}
