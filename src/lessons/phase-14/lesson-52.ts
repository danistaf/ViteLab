import type { Lesson } from '../../engine/types'

/**
 * Lección 52 · Caché y rendimiento
 *
 * Hechos usados (capturas reales del 7 dic 2026, scratch cap14/pages-headers.txt; MDN):
 * - GitHub Pages responde con Cache-Control: max-age=600 a todo (HTML, CSS, JS e imágenes) y
 *   no deja cambiarlo. Envía ETag y Last-Modified; con If-None-Match vigente responde 304.
 * - vite preview responde con Cache-Control: no-cache (cada visita pregunta al servidor).
 * - Vite pone un hash del contenido en los nombres de dist/assets (nombre-hash.ext): si el
 *   contenido no cambia, el nombre tampoco; si cambia, es una URL nueva (lección 7).
 * - Build real con Vite 8.4.1 cambiando solo un color de style.css: cambian el CSS y los JS que
 *   lo importan (index, utilidades y servicios); contacto.js conserva su nombre.
 * - Con nombres con hash, un servidor propio puede usar Cache-Control: max-age=31536000,
 *   immutable para assets/ y no-cache para el HTML (recomendación habitual, MDN).
 */
export const lesson52: Lesson = {
  id: 52,
  phase: 14,
  title: 'Caché y rendimiento',
  track: 'advanced',
  objective:
    'Entender cómo reutiliza el navegador los archivos ya descargados y por qué los nombres con hash de Vite hacen segura la caché.',
  steps: [
    {
      text: 'El archivo más rápido es el que no se descarga. El navegador guarda una copia de lo que recibe (la caché) y la reutiliza en la siguiente visita. Cuánto tiempo, lo decide el servidor con la cabecera Cache-Control.',
    },
    {
      text: 'GitHub Pages responde a todo con Cache-Control: max-age=600: durante 10 minutos el navegador usa su copia sin preguntar. Después pregunta con el ETag (una huella del archivo) y, si no ha cambiado, el servidor contesta 304 Not Modified, sin volver a enviarlo.',
      visual: 'cache-visits',
    },
    {
      text: 'Prueba las visitas en la visual: la primera descarga todo; a los 5 minutos no hay ninguna petición; a la hora, cada archivo se confirma con un 304 y apenas viajan bytes.',
      visual: 'cache-visits',
    },
    {
      text: 'El riesgo de la caché es servir una versión vieja. Por eso Vite pone un hash del contenido en los nombres de dist/assets: si cambias style.css, el CSS tiene otro nombre, es otra URL y se descarga sí o sí. El JS que importa ese CSS también cambia de nombre. Lo demás conserva su nombre y su copia.',
      visual: 'cache-visits',
    },
    {
      text: 'El HTML no lleva hash (la URL tiene que ser siempre la misma), así que es el archivo que hay que revisar en cada visita. En un servidor propio se suele dar caché larga a assets/ (max-age=31536000, immutable) y no-cache al HTML. En GitHub Pages no se puede cambiar: los 10 minutos son para todo.',
    },
    {
      text: 'Ten en cuenta que vite preview responde con Cache-Control: no-cache: pregunta siempre. Sirve para probar el build, no para medir la caché real de tu web publicada.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 51, patch: {} },
  endState: { from: 'lesson-start', lesson: 52, run: [] },
  demo: { type: 'visual', visual: 'cache-visits' },
  challenge: {
    type: 'predict',
    prompt:
      'Usa la visual con la visita «después de publicar un cambio en style.css» para comprobar tu respuesta.',
    question:
      'Cambias un color en style.css, haces el build y publicas en GitHub Pages. Un visitante que entró ayer vuelve hoy. ¿Qué archivos descarga enteros?',
    options: [
      'Todos, porque hay un deploy nuevo',
      'index.html, el CSS y los JS que lo importan; el logo y el favicon se confirman con 304',
      'Ninguno: tiene todo en caché',
      'Solo el CSS nuevo',
    ],
    answer: 1,
    hints: [
      'El CSS nuevo tiene otro nombre: ¿lo tiene el navegador en caché?',
      'En Vite, el nombre de un JS también cambia si cambia el CSS que importa.',
      'index.html no cambia de nombre, pero sí de contenido: enlaza los archivos nuevos.',
    ],
    solution: {
      explanation:
        'El CSS cambia de nombre, y con él los JS que lo importan (main.js lo importa): en Vite 8, el hash de un JS incluye su CSS. index.html enlaza esos nombres nuevos. Los tres se descargan con el HTML; el logo y el favicon siguen iguales y reciben 304.',
      actions: [],
    },
  },
  verification: [
    {
      question: '¿Qué significa Cache-Control: max-age=600?',
      options: [
        'Que el navegador puede usar su copia durante 600 segundos sin preguntar',
        'Que el archivo caduca en el servidor a los 600 segundos',
        'Que se descarga como mucho 600 veces',
      ],
      answer: 0,
      explanation:
        'Son 10 minutos de caché. Pasado ese tiempo, el navegador pregunta si el archivo ha cambiado.',
      hints: ['Vuelve al paso 2.', 'max-age está en segundos.', '600 s = 10 min.'],
    },
    {
      question: '¿Qué es un 304 Not Modified?',
      options: [
        'Un error del servidor',
        'La respuesta que confirma que la copia del navegador sigue valiendo, sin reenviar el archivo',
        'Una redirección a otra página',
      ],
      answer: 1,
      explanation: 'El navegador envía el ETag; si coincide, el servidor responde 304 sin cuerpo.',
      hints: ['Vuelve al paso 2.', 'Mira la visita «a la hora».', 'Apenas viajan bytes.'],
    },
    {
      question: '¿Por qué los nombres con hash hacen segura una caché larga?',
      options: [
        'Porque los archivos con hash pesan menos',
        'Porque el hash cifra el archivo',
        'Porque si el contenido cambia, el nombre cambia y el navegador lo pide como un archivo nuevo',
      ],
      answer: 2,
      explanation:
        'La URL vieja nunca recibe contenido nuevo: o el archivo es igual (vale la copia) o tiene otro nombre.',
      hints: ['Vuelve al paso 4.', 'Lección 7.', 'Otra versión, otra URL.'],
    },
  ],
  presenter: {
    keyIdea:
      'Caché larga para lo que tiene hash, revisión siempre para el HTML. Vite pone los hashes; el servidor pone las cabeceras.',
    liveDemo:
      'Recorre las cuatro visitas de la visual. En la última, señala qué archivos cambian de nombre (el CSS y los JS que lo importan) y cuáles no, y relaciónalo con el hash de la lección 7.',
    commonMistake:
      'Pensar que un deploy obliga a descargar todo otra vez, o medir la caché con vite preview (no-cache).',
    minutes: 15,
  },
  unlocks: 53,
}
