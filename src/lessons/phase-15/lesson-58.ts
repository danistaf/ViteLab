import type { Lesson } from '../../engine/types'
import { CONTACTO_L58, INDEX_L58, NOT_FOUND_HTML, SERVICIOS_L58 } from '../shared/finalProject'

const COMMIT = 'git commit -m "feat: añade descripciones y página 404"'

/**
 * Lección 58 · Checklist profesional
 *
 * Parte del final de la 57. La visual calcula cada punto con el proyecto del alumno
 * (src/engine/checklist). Al empezar fallan dos: la descripción de cada página y la 404.
 *
 * Hechos usados (documentación de GitHub Pages «Creating a custom 404 page», MDN <meta
 * name="description"> y build real de Vite 8.4.1, 6 dic 2026):
 * - GitHub Pages muestra el 404.html de la raíz del sitio cuando una dirección no existe.
 * - Lo de public/ se copia a dist/ tal cual: public/404.html → dist/404.html. No pasa por Vite,
 *   así que sus enlaces llevan la base escrita a mano (/mi-web/).
 * - Con las descripciones, el build real da index.html 1,18 kB, servicios.html 1,54 kB y
 *   contacto.html 1,16 kB; el informe no lista 404.html.
 */
export const lesson58: Lesson = {
  id: 58,
  phase: 15,
  title: 'Checklist profesional',
  track: 'core',
  objective:
    'Revisar el proyecto con una lista de comprobación profesional, corregir lo que falta y publicarlo.',
  steps: [
    {
      text: 'Antes de dar una web por terminada, se revisa con una lista. Esta se calcula con tu proyecto: configuración, build, accesibilidad, buscadores y publicación. Dos puntos están en rojo.',
      visual: 'pro-checklist',
    },
    {
      text: 'Los buscadores enseñan el <title> y la descripción de cada página. Añade en el <head> de cada una <meta name="description" content="…" />, con un texto distinto que resuma esa página.',
    },
    {
      text: 'Si alguien abre una dirección que no existe, GitHub Pages muestra tu 404.html. Créala en public/: Vite la copia tal cual a dist/. Como no pasa por Vite, escribe la base a mano en el enlace: href="/mi-web/".',
    },
    {
      text: 'El último punto es publicar: un commit con los cambios y git push. La lista se pone en verde y tu web está terminada.',
      visual: 'pro-checklist',
    },
  ],
  startState: { from: 'lesson-end', lesson: 57, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 58,
    run: [
      { type: 'write', path: 'index.html', content: INDEX_L58 },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_L58 },
      { type: 'write', path: 'contacto.html', content: CONTACTO_L58 },
      { type: 'write', path: 'public/404.html', content: NOT_FOUND_HTML },
      { type: 'command', input: 'git add .' },
      { type: 'command', input: COMMIT },
      { type: 'command', input: 'git push' },
    ],
  },
  demo: { type: 'visual', visual: 'pro-checklist' },
  challenge: {
    type: 'edit-file',
    file: 'public/404.html',
    prompt:
      'Pon en verde toda la lista: una <meta name="description"> en cada página, public/404.html con un enlace a la portada, y después commit y push.',
    validator: 'checklist',
    hints: [
      'Mira la visual: cada punto en rojo dice qué falta.',
      'Debajo de la línea viewport de cada página: <meta name="description" content="Un resumen de la página" />. public/404.html es un HTML corto con <a href="/mi-web/">Volver a la portada</a>.',
      `Después: git add . · ${COMMIT} · git push`,
    ],
    solution: {
      explanation:
        'Cada página tiene su descripción, dist/404.html existe y todo está publicado. Con npm run build, el informe no lista 404.html porque viene de public/, pero está en dist/.',
      actions: [
        { type: 'write', path: 'index.html', content: INDEX_L58 },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_L58 },
        { type: 'write', path: 'contacto.html', content: CONTACTO_L58 },
        { type: 'write', path: 'public/404.html', content: NOT_FOUND_HTML },
        { type: 'command', input: 'git add .' },
        { type: 'command', input: COMMIT },
        { type: 'command', input: 'git push' },
      ],
    },
  },
  verification: [
    {
      question: '¿Por qué el enlace de public/404.html lleva /mi-web/ escrito a mano?',
      options: [
        'Porque lo de public/ no pasa por Vite: ni base ni %BASE_URL% se aplican',
        'Porque GitHub Pages no admite enlaces relativos',
        'Porque así carga más rápido',
      ],
      answer: 0,
      explanation:
        'Vite copia public/ tal cual. Además, la 404 puede aparecer en cualquier dirección, así que un enlace relativo como ./ apuntaría a sitios distintos.',
      hints: ['Repasa la lección 24.', 'public/ se copia sin tocar.', '¿Quién aplica base?'],
    },
    {
      question: '¿Para qué sirve <meta name="description">?',
      options: [
        'Para que la página cargue antes',
        'Para dar un resumen de la página, que los buscadores pueden enseñar en sus resultados',
        'Para que funcione aria-current',
      ],
      answer: 1,
      explanation:
        'No cambia lo que se ve en la página: es información para buscadores y para quien comparte el enlace.',
      hints: ['Está en el <head>.', 'No se ve en la página.', 'Piensa en un buscador.'],
    },
    {
      question: 'Corriges la descripción de una página. ¿Cuándo cambia la web publicada?',
      options: [
        'Al guardar el archivo',
        'Al hacer git commit',
        'Cuando haces git push y el workflow termina',
      ],
      answer: 2,
      explanation: 'Lo publicado sale del build que hace GitHub Actions con lo que hay en main.',
      hints: ['Repasa la lección 57.', 'El commit es local.', 'Falta subirlo.'],
    },
  ],
  presenter: {
    keyIdea:
      'Una web profesional se revisa con una lista: configuración, build, accesibilidad, buscadores y publicación.',
    liveDemo:
      'Abre la visual, corrige un punto cada vez y enseña cómo se pone en verde. Termina con commit y push.',
    commonMistake:
      'Usar la misma descripción en todas las páginas, o enlazar la 404 con rutas relativas que fallan en direcciones anidadas.',
    minutes: 15,
  },
  unlocks: null,
}
