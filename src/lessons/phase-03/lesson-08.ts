import { DEV_PORT, PREVIEW_PORT } from '../../content/realOutputs'
import type { Lesson } from '../../engine/types'
import { courseIndexHtml, LOGO_PATH } from '../shared/projects'

const INDEX_WITH_FOOTER = courseIndexHtml({
  script: '/src/js/main.js',
  logo: `/${LOGO_PATH}`,
  footer: true,
})

/**
 * Lección 8 · Vista previa de producción
 *
 * Hechos usados:
 * - npm run preview ejecuta vite preview y sirve dist/ en http://localhost:4173 (salida real).
 * - Sin dist/, preview no tiene nada que servir: hay que hacer build antes.
 * - vite preview sirve para probar el build en local; no es un servidor de producción.
 *
 * La lección empieza con un cambio en index.html posterior al último build (un pie de página),
 * para que dev y preview muestren cosas distintas.
 */
export const lesson08: Lesson = {
  id: 8,
  phase: 3,
  title: 'Vista previa de producción',
  track: 'core',
  objective:
    'Comprobar el resultado del build en local con npm run preview y entender en qué se diferencia del servidor de desarrollo.',
  steps: [
    {
      text: `npm run preview arranca un servidor local que sirve dist/, en http://localhost:${PREVIEW_PORT}. Sirve para revisar el build antes de publicarlo. No es un servidor para producción.`,
      visual: 'server-compare',
    },
    {
      text: `Compara con tu proyecto: dev (${DEV_PORT}) sirve src/ módulo a módulo y con HMR. preview (${PREVIEW_PORT}) sirve dist/: archivos minificados, con hash y sin HMR.`,
      visual: 'server-compare',
    },
    {
      text: 'Hemos añadido un pie de página a index.html después del último build. Fíjate en el aviso: dist/ está desactualizado. preview no sabe nada del cambio hasta que vuelves a hacer build.',
      visual: 'server-compare',
    },
    {
      text: 'La rutina: cambias el código, npm run build y después npm run preview. Si un servidor ocupa la terminal, páralo con q o Ctrl+C. Pruébalo: lanza preview antes y después del build y mira el pie.',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 7,
    patch: { add: { 'index.html': { kind: 'text', content: INDEX_WITH_FOOTER } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 8,
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'npm run dev',
      content: `http://localhost:${DEV_PORT}
Sirve: index.html y src/ (código fuente)
Peticiones: /src/js/main.js, /src/css/style.css…
Minificado: no
Nombres con hash: no
HMR: sí
Para: desarrollar`,
    },
    right: {
      label: 'npm run preview',
      content: `http://localhost:${PREVIEW_PORT}
Sirve: dist/ (resultado del último build)
Peticiones: /assets/index-[hash].js, /assets/index-[hash].css…
Minificado: sí
Nombres con hash: sí
HMR: no
Para: revisar el build antes de publicar`,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Consigue que la vista previa de producción muestre el pie de página nuevo. Si quieres verlo fallar primero, lanza preview, mira la vista previa y para el servidor con q.',
    expected: ['npm run build', 'npm run preview'],
    hints: [
      'preview sirve dist/. ¿Está dist/ al día con index.html?',
      'Primero hay que regenerar dist/. Si un servidor ocupa la terminal, páralo con q.',
      'Escribe npm run build y después npm run preview.',
    ],
    solution: {
      explanation:
        'dist/ era del build anterior, sin el pie. npm run build lo regenera con el index.html nuevo y npm run preview lo sirve en el puerto 4173, como quedará publicado.',
      actions: [
        { type: 'command', input: 'npm run build' },
        { type: 'command', input: 'npm run preview' },
      ],
    },
  },
  verification: [
    {
      question:
        'Cambias el CSS y miras la página de npm run preview sin volver a hacer build. ¿Qué ves?',
      options: [
        'El CSS nuevo, aplicado con HMR',
        'El CSS de antes: preview sirve dist/ tal como quedó en el último build',
        'Una página en blanco',
      ],
      answer: 1,
      explanation:
        'preview no mira src/: sirve los archivos de dist/. Hasta el siguiente build, dist/ conserva la versión anterior.',
      hints: ['Vuelve al paso 3.', '¿Qué carpeta sirve preview?', 'preview no tiene HMR.'],
    },
    {
      question: '¿Para qué sirve npm run preview?',
      options: [
        'Para comprobar en local el resultado del build antes de publicarlo',
        'Para publicar la web en internet',
        'Para desarrollar con HMR',
      ],
      answer: 0,
      explanation:
        'Es un servidor local para revisar dist/. Publicar es otra cosa (fase 5) y para desarrollar está npm run dev.',
      hints: [
        'Lee el paso 1.',
        'localhost solo lo ves tú.',
        'Para desarrollar ya tienes otro comando.',
      ],
    },
    {
      question: 'Ejecutas npm run preview en un proyecto recién descargado, sin dist/. ¿Qué pasa?',
      options: [
        'Hace el build automáticamente',
        'Arranca el servidor de desarrollo',
        'Avisa de que no hay dist/: antes hay que hacer npm run build',
      ],
      answer: 2,
      explanation:
        'preview no construye nada: solo sirve lo que hay en dist/. Sin build previo no tiene qué servir.',
      hints: [
        'preview y build son comandos distintos.',
        '¿De dónde saca preview los archivos?',
        'Prueba en la terminal: borra dist/ y lanza preview.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'dev sirve el código fuente con HMR; preview sirve dist/ tal como se publicará. Cada cambio necesita un build nuevo para verse en preview.',
    liveDemo:
      'Lanza npm run preview antes del build: el pie no aparece y el aviso dice que dist/ está desactualizado. Para con q, haz npm run build y vuelve a lanzar preview.',
    commonMistake:
      'Creer que preview muestra los últimos cambios sin hacer build, o usar vite preview como servidor de producción.',
    minutes: 8,
  },
  unlocks: 9,
}
