import type { Lesson } from '../../engine/types'
import { STYLE_L24 } from '../phase-08/lesson-24'
import {
  SERVICIO_PARTIAL,
  SERVICIOS_CSS,
  SERVICIOS_L41,
  SERVICIOS_L42,
} from '../shared/pagesProject'

/**
 * Lección 42 · Componentización básica y reutilización
 *
 * Hechos usados (código de vite-plugin-html-inject 1.2.0 y Vite 8.4.1 real, 6 dic 2026):
 * - Cada atributo de <load /> sustituye {=$nombre} en el archivo incluido. Los valores van
 *   entre comillas dobles y no pueden llevar comillas dobles.
 * - Un {=$nombre} sin valor se queda tal cual (salvo con la opción replace.undefined).
 * - El mismo archivo se puede incluir varias veces con valores distintos.
 */
export const lesson42: Lesson = {
  id: 42,
  phase: 12,
  title: 'Componentización básica y reutilización',
  track: 'core',
  objective:
    'Convertir un bloque repetido en un componente con argumentos y reutilizarlo con datos distintos.',
  steps: [
    {
      text: 'En servicios.html, las tres tarjetas tienen la misma estructura y solo cambian el título y el texto. Si mañana cada tarjeta lleva un icono, tocarías tres sitios.',
      visual: 'component-args',
    },
    {
      text: 'Un componente es un trozo de HTML reutilizable con huecos. Con vite-plugin-html-inject, los huecos se escriben {=$nombre}: <h3>{=$titulo}</h3>.',
    },
    {
      text: 'Cada <load /> rellena los huecos con sus atributos: <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />. El mismo archivo sirve para las tres tarjetas.',
      visual: 'component-args',
    },
    {
      text: 'Los valores van entre comillas dobles y no pueden llevar comillas dobles dentro. Si olvidas un atributo, el hueco {=$nombre} sale tal cual en la página: compruébalo en la vista previa.',
      visual: 'component-args',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 41,
    patch: { add: { 'src/css/style.css': { kind: 'text', content: STYLE_L24 + SERVICIOS_CSS } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 42,
    run: [
      { type: 'write', path: 'src/partials/servicio.html', content: SERVICIO_PARTIAL },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_L42 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Tres tarjetas escritas', filename: 'servicios.html', content: SERVICIOS_L41 },
    right: {
      label: 'Un componente, tres usos',
      filename: 'servicios.html',
      content: SERVICIOS_L42,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'servicios.html',
    prompt:
      'Crea el componente src/partials/servicio.html (un <li class="servicio"> con {=$titulo} en un <h3> y {=$texto} en un <p>) y usa tres <load /> en servicios.html en lugar de los tres <li>.',
    validator:
      'file-matches:src/partials/servicio.html::<li class="servicio">[\\s\\S]*<h3>\\{=\\$titulo\\}</h3>[\\s\\S]*<p>\\{=\\$texto\\}</p> && matches:(<load\\s+src="src/partials/servicio\\.html"(\\s+(titulo|texto)="[^"]+"){2}\\s*/>[\\s\\S]*){3} && not-matches:<li>',
    hints: [
      'Crea src/partials/servicio.html con cuatro líneas: <li class="servicio">, <h3>{=$titulo}</h3>, <p>{=$texto}</p> y </li>.',
      'En servicios.html, cambia <li>Diseño web: páginas claras y rápidas.</li> por <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />',
      'Haz lo mismo con Formación («Cursos prácticos de Vite.») y Publicación («Tu web en GitHub Pages.»).',
    ],
    solution: {
      explanation:
        'Las tres tarjetas salen del mismo componente. En la vista previa, pulsa Servicios: cada tarjeta tiene su título y su texto.',
      actions: [
        { type: 'write', path: 'src/partials/servicio.html', content: SERVICIO_PARTIAL },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_L42 },
      ],
    },
  },
  verification: [
    {
      question: 'En el componente pones <h3>{=$titulo}</h3>. ¿Qué atributo lo rellena?',
      options: ['nombre="…"', 'data-titulo="…"', 'titulo="…"'],
      answer: 2,
      explanation: 'El nombre del hueco y el del atributo son el mismo: {=$titulo} ← titulo="…".',
      hints: ['Vuelve al paso 3.', 'Mira la visual.', 'Mismo nombre, sin {=$ }.'],
    },
    {
      question: 'Olvidas el atributo texto en un <load />. ¿Qué sale en la página?',
      options: ['El texto {=$texto}, tal cual', 'Un error 500', 'Un párrafo vacío'],
      answer: 0,
      explanation:
        'El plugin solo cambia los huecos que tienen valor. Los demás se quedan, salvo que configures replace.undefined (lo verás en la lección 45).',
      hints: ['Vuelve al paso 4.', 'No es un error.', 'El hueco no se toca.'],
    },
  ],
  presenter: {
    keyIdea:
      'Un componente es HTML con huecos: se escribe una vez y cada <load /> lo rellena con sus datos.',
    liveDemo:
      'Abre la visual con servicios.html. Quita un atributo de un <load /> y enseña cómo aparece {=$texto} en la vista previa.',
    commonMistake:
      'Escribir el valor con comillas simples o con comillas dobles dentro: el plugin solo reconoce atributos con comillas dobles.',
    minutes: 12,
  },
  unlocks: 43,
}
