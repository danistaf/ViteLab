import type { Lesson } from '../../engine/types'
import { CABECERA_BASE_URL, CABECERA_PARTIAL, VITE_CONFIG_FOLDER } from '../shared/pagesProject'

/**
 * Lección 44 · Rutas amigables (opcional)
 *
 * Es opcional: la lección 45 parte del final de la 43, no de esta.
 *
 * Hechos usados (Vite 8.4.1 real y documentación de GitHub Pages, 6 dic 2026):
 * - Con servicios/index.html en input, dist/servicios/index.html se sirve en /mi-web/servicios/.
 * - En vite dev y vite preview, /mi-web/servicios (sin barra) responde con index.html;
 *   /mi-web/servicios.html sin .html también funciona en los dos (medido).
 * - Vite cambia %BASE_URL% en el HTML (también dentro de los includes) por la base: /mi-web/.
 *   Un enlace relativo como ./ dejaría de funcionar desde la subcarpeta.
 * - GitHub Pages solo entrega archivos: no admite reglas de reescritura. Admite un 404.html
 *   propio (documentado). La redirección de /servicios a /servicios/ y servir servicios.html
 *   en /servicios son comportamientos habituales, no documentados.
 */
export const lesson44: Lesson = {
  id: 44,
  phase: 12,
  title: 'Rutas amigables',
  track: 'core',
  optional: true,
  objective:
    'Publicar la página de servicios en /mi-web/servicios/ en lugar de /mi-web/servicios.html, y conocer los límites de GitHub Pages.',
  steps: [
    {
      text: 'Una ruta amigable es una URL limpia: /mi-web/servicios/ en lugar de /mi-web/servicios.html. GitHub Pages solo entrega archivos y no permite reglas para reescribir URL. El truco es una carpeta con su index.html.',
      visual: 'friendly-urls',
    },
    {
      text: "Mueve servicios.html a servicios/index.html y cambia input: ['index.html', 'servicios/index.html']. El build crea dist/servicios/index.html, y el servidor la entrega al pedir la carpeta: /mi-web/servicios/.",
    },
    {
      text: 'Desde la subcarpeta, el enlace ./ apuntaría a /mi-web/servicios/. Usa rutas desde la base: Vite cambia %BASE_URL% por /mi-web/ en el HTML y en los includes. En el menú: href="%BASE_URL%" y href="%BASE_URL%servicios/".',
    },
    {
      text: 'Ojo con la barra final: /mi-web/servicios sin barra muestra la portada en vite preview. GitHub Pages suele redirigir a la carpeta, pero no está documentado. Enlaza siempre con la barra final.',
      visual: 'friendly-urls',
    },
  ],
  startState: { from: 'lesson-end', lesson: 43, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 44,
    run: [
      { type: 'move', from: 'servicios.html', to: 'servicios/index.html' },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_FOLDER },
      { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_BASE_URL },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Enlaces relativos',
      filename: 'src/partials/cabecera.html',
      content: CABECERA_PARTIAL,
    },
    right: {
      label: 'Desde la base',
      filename: 'src/partials/cabecera.html',
      content: CABECERA_BASE_URL,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      'Mueve servicios.html a servicios/index.html, actualiza input, cambia los enlaces del menú a %BASE_URL% y %BASE_URL%servicios/, y ejecuta npm run build.',
    validator:
      'file-exists:servicios/index.html && file-missing:servicios.html && matches:\\binput\\s*:[\\s\\S]*servicios/index\\.html && file-matches:src/partials/cabecera.html::href="%BASE_URL%" && file-matches:src/partials/cabecera.html::href="%BASE_URL%servicios/" && file-exists:dist/servicios/index.html',
    hints: [
      'En el árbol de archivos, crea la carpeta servicios y mueve servicios.html dentro con el nombre index.html.',
      "En vite.config.js: input: ['index.html', 'servicios/index.html'],",
      'En src/partials/cabecera.html: <a href="%BASE_URL%">Inicio</a> y <a href="%BASE_URL%servicios/">Servicios</a>. Después, npm run build.',
    ],
    solution: {
      explanation:
        'dist/ tiene servicios/index.html. Mira la tabla de la visual: /mi-web/servicios/ funciona en preview y en GitHub Pages.',
      actions: [
        { type: 'move', from: 'servicios.html', to: 'servicios/index.html' },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_FOLDER },
        { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_BASE_URL },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: '¿Cómo consigues /mi-web/servicios/ en GitHub Pages?',
      options: [
        'Con una regla de reescritura en la configuración de Pages',
        'Con la carpeta servicios/ y su index.html dentro',
        'No se puede',
      ],
      answer: 1,
      explanation: 'Pages solo entrega archivos. Al pedir una carpeta, entrega su index.html.',
      hints: ['Vuelve al paso 1.', 'Pages no reescribe URL.', 'Piensa en carpetas.'],
    },
    {
      question: 'Desde /mi-web/servicios/, ¿a dónde lleva un enlace href="./"?',
      options: ['A /mi-web/', 'A /', 'A /mi-web/servicios/'],
      answer: 2,
      explanation:
        './ es la carpeta actual. Por eso el menú usa %BASE_URL%, que Vite cambia por /mi-web/.',
      hints: ['Vuelve al paso 3.', 'Relativo a la URL actual.', 'La carpeta actual es servicios/.'],
    },
  ],
  presenter: {
    keyIdea:
      'En un hosting estático, una ruta amigable es una carpeta con index.html; los enlaces, desde la base.',
    liveDemo:
      'Enseña la tabla de la visual antes y después del cambio. Con npm run preview, prueba /mi-web/servicios sin barra.',
    commonMistake:
      'Dejar enlaces relativos (./) en el menú compartido: desde la subcarpeta llevan a otro sitio.',
    minutes: 12,
  },
  unlocks: 45,
}
