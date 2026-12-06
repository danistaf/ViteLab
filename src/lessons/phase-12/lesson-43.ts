import type { Lesson } from '../../engine/types'
import { VITE_CONFIG_INPUT } from '../shared/pagesProject'

/**
 * Lección 43 · Single Page frente a Multi Page
 *
 * Hechos usados (vite.dev/guide/build «Multi-Page App» y builds reales de Vite 8.4.1,
 * 6 dic 2026):
 * - Sin input, vite build solo construye index.html: servicios.html no llega a dist/.
 * - vite preview responde con index.html a una ruta que no existe (servidor tipo SPA);
 *   GitHub Pages daría un 404.
 * - input acepta una lista: ['index.html', 'servicios.html']. La documentación usa un objeto
 *   con resolve(import.meta.dirname, '…'); en la lista, cada entrada toma el nombre del archivo.
 * - Con dos páginas, Rolldown crea un fragmento por página y uno común (utilidades-….js) con
 *   lo que comparten; el CSS común va en utilidades-….css. Cada HTML lo enlaza con
 *   <link rel="modulepreload">. 12 módulos.
 */
export const lesson43: Lesson = {
  id: 43,
  phase: 12,
  title: 'Single Page frente a Multi Page',
  track: 'core',
  objective:
    'Distinguir una SPA de una web multipágina y conseguir que vite build construya todas las páginas.',
  steps: [
    {
      text: 'Una SPA (Single Page Application) tiene un solo HTML: al navegar, el JS cambia el contenido sin pedir otra página. Una MPA (Multi Page) tiene un HTML por página. Tu web es una MPA: index.html y servicios.html.',
    },
    {
      text: 'Ejecuta npm run build y mira dist/: no hay servicios.html. Vite construye solo index.html, salvo que le digas qué otras páginas hay. Con npm run preview, Servicios muestra la portada; en GitHub Pages, un error 404.',
      visual: 'pages-build',
    },
    {
      text: "Las páginas se declaran en vite.config.js con input: input: ['index.html', 'servicios.html']. La documentación lo escribe como un objeto con resolve(import.meta.dirname, 'servicios.html'); el resultado es el mismo.",
    },
    {
      text: 'Con dos páginas, Vite crea un JS para cada una y otro común con lo que comparten (utilidades-….js y su CSS). Al pasar de Inicio a Servicios, el navegador reutiliza lo común de la caché.',
      visual: 'pages-build',
    },
  ],
  startState: { from: 'lesson-end', lesson: 42, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 43,
    run: [
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_INPUT },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: { type: 'visual', visual: 'pages-build' },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Haz que el build construya las dos páginas: añade input: ['index.html', 'servicios.html'] a vite.config.js y ejecuta npm run build hasta ver dist/servicios.html.",
    validator:
      'matches:\\binput\\s*:[\\s\\S]*index\\.html[\\s\\S]*servicios\\.html && file-exists:dist/servicios.html && file-exists:dist/index.html',
    hints: [
      'input va dentro de defineConfig({ … }), al mismo nivel que base y plugins.',
      "Debajo de base: input: ['index.html', 'servicios.html'],",
      'Guarda vite.config.js y ejecuta npm run build en la terminal.',
    ],
    solution: {
      explanation:
        'dist/ tiene index.html y servicios.html, cada una con su JS y un JS y un CSS comunes. Ejecuta npm run preview y pulsa Servicios: ahora sí carga su página.',
      actions: [
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_INPUT },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: 'Sin input en vite.config.js, ¿qué páginas construye vite build?',
      options: ['Todos los .html del proyecto', 'Solo index.html', 'Ninguna'],
      answer: 1,
      explanation:
        'index.html es la entrada por defecto. Las demás páginas hay que declararlas en input.',
      hints: ['Vuelve al paso 2.', 'Mira dist/ antes del cambio.', 'Hay una por defecto.'],
    },
    {
      question: '¿Qué diferencia a una SPA de una MPA?',
      options: [
        'La SPA tiene un solo HTML y el JS cambia el contenido; la MPA, un HTML por página',
        'La SPA no usa JavaScript',
        'La MPA no se puede publicar en GitHub Pages',
      ],
      answer: 0,
      explanation:
        'Las dos se pueden publicar. Una MPA funciona sin JS para navegar y cada página tiene su URL real.',
      hints: ['Vuelve al paso 1.', 'Cuenta los HTML.', 'Single = uno.'],
    },
    {
      question: 'Al ir de Inicio a Servicios, ¿qué vuelve a descargar el navegador?',
      options: [
        'Todo: los dos JS y el CSS',
        'Solo index.html',
        'servicios.html y su JS; lo común ya está en la caché',
      ],
      answer: 2,
      explanation:
        'El JS y el CSS comunes tienen el mismo nombre con hash en las dos páginas: el navegador los reutiliza.',
      hints: ['Mira la visual.', 'Piensa en la caché.', 'Lo común no cambia de nombre.'],
    },
  ],
  presenter: {
    keyIdea:
      'vite build solo construye index.html: en una web multipágina, cada página se declara en input.',
    liveDemo:
      'Haz npm run build y npm run preview sin input: Servicios enseña la portada. Añade input, repite y enseña dist/ y el JS común.',
    commonMistake:
      'Ver que todo funciona en npm run dev y publicar sin comprobar dist/: en GitHub Pages, servicios.html da 404.',
    minutes: 15,
  },
  unlocks: 44,
}
