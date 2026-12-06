import { SERVICIOS_PAGE_JS } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'
import {
  INDEX_L40,
  INDEX_L40_START,
  SERVICIOS_L40,
  SERVICIOS_L40_START,
} from '../shared/pagesProject'

/**
 * Lección 40 · Limitaciones del HTML tradicional
 *
 * Empieza desde el final de la lección 27: las fases 9 a 11 llegan en el Hito 6.
 *
 * Hechos usados (Vite 8.4.1, 6 dic 2026):
 * - HTML no tiene una forma de incluir un archivo en otro: cada página repite la cabecera,
 *   el menú y el pie.
 * - npm run dev entrega cualquier .html del proyecto: /mi-web/servicios.html funciona.
 */
export const lesson40: Lesson = {
  id: 40,
  phase: 12,
  title: 'Limitaciones del HTML tradicional',
  track: 'core',
  objective:
    'Crear una segunda página y comprobar por qué copiar la cabecera y el menú en cada HTML no escala.',
  steps: [
    {
      text: 'Tu web crece: ya tiene servicios.html, la página de servicios. Para no empezar de cero, se ha copiado index.html entero y se ha cambiado el contenido de <main>.',
      visual: 'page-duplication',
    },
    {
      text: 'La cabecera, el menú y el pie están repetidos, línea a línea, en los dos archivos. HTML no tiene una etiqueta para incluir un archivo dentro de otro: cada página lleva su copia.',
      visual: 'page-duplication',
    },
    {
      text: 'Ahora el menú necesita un enlace a Servicios, e Inicio tiene que llevar a la página principal (./) y no a #inicio. Hay que hacer el mismo cambio en cada página. Con diez páginas, diez veces, y basta olvidar una para que el menú no coincida.',
    },
    {
      text: 'Arranca npm run dev y pulsa Servicios en la vista previa: el servidor de desarrollo entrega cualquier .html del proyecto. Más adelante verás que el build no hace lo mismo.',
      visual: 'page-duplication',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 27,
    patch: {
      add: {
        'index.html': { kind: 'text', content: INDEX_L40_START },
        'servicios.html': { kind: 'text', content: SERVICIOS_L40_START },
        'src/js/servicios.js': { kind: 'text', content: SERVICIOS_PAGE_JS },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 40,
    run: [
      { type: 'write', path: 'index.html', content: INDEX_L40 },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_L40 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Menú antes', filename: 'index.html', content: INDEX_L40_START },
    right: { label: 'Menú con Servicios', filename: 'index.html', content: INDEX_L40 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'index.html',
    prompt:
      'Actualiza el menú en las dos páginas, index.html y servicios.html: Inicio enlaza a ./ y, después, añade <a href="servicios.html">Servicios</a>.',
    validator:
      'matches:<a href="\\./">Inicio</a> && matches:<a href="servicios\\.html">Servicios</a> && file-matches:servicios.html::<a href="\\./">Inicio</a> && file-matches:servicios.html::<a href="servicios\\.html">Servicios</a>',
    hints: [
      'Busca <nav class="menu"> en index.html. Después haz lo mismo en servicios.html.',
      'Cambia <a href="#inicio">Inicio</a> por <a href="./">Inicio</a>.',
      'Debajo de Inicio, con la misma sangría: <a href="servicios.html">Servicios</a>. Repite los dos cambios en servicios.html.',
    ],
    solution: {
      explanation:
        'Has hecho el mismo cambio dos veces. En la lección siguiente, la cabecera vivirá en un solo archivo y las dos páginas la incluirán.',
      actions: [
        { type: 'write', path: 'index.html', content: INDEX_L40 },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_L40 },
      ],
    },
  },
  verification: [
    {
      question: '¿Cómo incluye HTML, por sí solo, un archivo dentro de otro?',
      options: [
        'Con <include src="…">',
        'No puede: cada página lleva su copia',
        'Con <link rel="import">',
      ],
      answer: 1,
      explanation:
        'HTML no tiene includes. <link rel="import"> existió en algunos navegadores y se retiró. Por eso hacen falta herramientas.',
      hints: [
        'Vuelve al paso 2.',
        'Piensa en por qué has copiado la cabecera.',
        'No hay etiqueta para eso.',
      ],
    },
    {
      question: 'Tienes 10 páginas copiadas y cambias el texto del menú. ¿Cuántos archivos tocas?',
      options: ['1', '2', '10'],
      answer: 2,
      explanation: 'Uno por página, y el riesgo de olvidar alguno crece con cada página nueva.',
      hints: ['Mira la visual.', 'Cada página tiene su copia.', 'Una copia por página.'],
    },
    {
      question: 'Con npm run dev, ¿se ve servicios.html al pulsar Servicios?',
      options: [
        'Sí: el servidor de desarrollo entrega cualquier .html del proyecto',
        'No: hay que configurarlo antes',
        'Solo después de npm run build',
      ],
      answer: 0,
      explanation:
        'En desarrollo, Vite sirve los archivos del proyecto tal como están. El build es otra historia, como verás en la lección 43.',
      hints: ['Vuelve al paso 4.', 'Pruébalo en la vista previa.', 'Dev sirve archivos tal cual.'],
    },
  ],
  presenter: {
    keyIdea:
      'HTML no tiene includes: con varias páginas, la cabecera y el menú se copian y cada cambio se repite.',
    liveDemo:
      'Enseña la visual con las líneas repetidas. Cambia el menú solo en index.html y navega a Servicios en la vista previa: el menú no coincide.',
    commonMistake:
      'Actualizar el menú en una página y olvidar la otra. O dejar Inicio con #inicio, que desde servicios.html no lleva a la portada.',
    minutes: 10,
  },
  unlocks: 41,
}
