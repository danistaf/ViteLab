import type { Lesson } from '../../engine/types'

/**
 * Lección 1 · ¿Qué es Vite y por qué existe?
 * Referencia de calidad para el resto de lecciones (Hito 3).
 *
 * Hechos de Vite usados (documentación oficial, guía "Why Vite"):
 * - Las herramientas basadas en empaquetar procesan toda la aplicación antes de servirla en desarrollo.
 * - Vite sirve el código fuente como módulos ES nativos: el navegador pide cada módulo cuando lo necesita.
 * - HMR sustituye solo el módulo que cambia, sin recargar la página.
 * - Para producción, Vite sí genera un paquete optimizado (npm run build).
 * - "Vite" es "rápido" en francés.
 */
export const lesson01: Lesson = {
  id: 1,
  phase: 1,
  title: '¿Qué es Vite y por qué existe?',
  track: 'core',
  objective:
    'Entender qué problema resuelve Vite: abre tu web al instante sirviendo cada módulo cuando el navegador lo pide, y aplica tus cambios al momento con HMR.',
  steps: [
    {
      text: 'Dos herramientas van a abrir la misma web. Pulsa «Empezar la carrera» y observa cuál la muestra antes.',
      visual: 'startup-race',
    },
    {
      text: 'La de arriba empaqueta todos los módulos antes de servir la página. Vite arranca el servidor enseguida y entrega cada módulo cuando el navegador lo pide. Los que la página no usa, ni los toca.',
      visual: 'startup-race',
    },
    {
      text: 'Mueve el deslizador. Cuantos más módulos tiene un proyecto, más tarda en arrancar si hay que empaquetarlo todo. Con Vite, lo que importa es lo que usa la página que abres.',
      visual: 'module-scale',
    },
    {
      text: 'Ahora mientras trabajas. Escribe tu nombre en las dos páginas y cambia el color. Con recarga completa pierdes lo escrito; con HMR (sustitución de módulos en caliente) solo cambia el estilo.',
      visual: 'hmr-vs-reload',
    },
    {
      text: 'Vite significa «rápido» en francés. En desarrollo sirve módulos bajo demanda y actualiza con HMR. Para publicar, «npm run build» sí empaqueta y optimiza todo en dist/. Observa la demostración y haz el reto.',
    },
  ],
  startState: { from: 'empty' },
  endState: { from: 'empty' },
  demo: {
    type: 'simulator',
    mode: 'dev',
    script: [
      { type: 'request', path: 'index.html' },
      { type: 'request', path: 'src/main.js' },
      { type: 'request', path: 'src/style.css' },
      { type: 'request', path: 'src/counter.js' },
      { type: 'hmr', path: 'src/style.css', update: 'css' },
    ],
  },
  challenge: {
    type: 'arrange',
    prompt:
      'Ordena lo que pasa desde que arrancas el servidor de Vite hasta que la página tiene todo su código.',
    items: [
      'El navegador pide los módulos que importa main.js',
      'El navegador pide index.html',
      'Arrancas el servidor con npm run dev',
      'Vite entrega main.js',
      'El navegador encuentra <script type="module"> y pide main.js',
    ],
    correctOrder: [
      'Arrancas el servidor con npm run dev',
      'El navegador pide index.html',
      'El navegador encuentra <script type="module"> y pide main.js',
      'Vite entrega main.js',
      'El navegador pide los módulos que importa main.js',
    ],
    hints: [
      'Nada puede pasar en el navegador si el servidor no está en marcha.',
      'El navegador siempre empieza por la página: index.html. Es ella la que le dice qué JavaScript cargar.',
      'Cada módulo se pide cuando otro lo necesita: primero index.html, luego main.js y después lo que main.js importa.',
    ],
    solution: {
      explanation:
        'Primero arrancas el servidor. El navegador pide index.html, encuentra el <script type="module"> y pide main.js; Vite lo entrega y, al leer sus import, el navegador pide los siguientes módulos. Nada se empaqueta por adelantado.',
      actions: [],
    },
  },
  verification: [
    {
      question:
        'Tu proyecto tiene 300 módulos y abres una página que solo usa 20. En desarrollo, ¿cuántos módulos tiene que entregar Vite para mostrarla?',
      options: [
        'Los 300, empaquetados',
        'Unos 20: los que pide el navegador',
        'Ninguno hasta hacer build',
      ],
      answer: 1,
      explanation:
        'Vite entrega cada módulo cuando el navegador lo pide. Los módulos que la página no importa no se procesan para mostrarla.',
      hints: [
        'Recuerda el deslizador del paso 3.',
        '¿Quién decide qué módulos hacen falta: Vite o el navegador al leer los import?',
        'Bajo demanda significa «solo lo que se pide».',
      ],
    },
    {
      question:
        'Con el servidor de Vite en marcha has escrito en un formulario de tu web y cambias un color en el CSS. ¿Qué ves?',
      options: [
        'El color cambia y lo escrito sigue ahí',
        'La página se recarga y pierdes lo escrito',
        'No cambia nada hasta reiniciar el servidor',
      ],
      answer: 0,
      explanation:
        'Con HMR Vite sustituye solo el CSS que ha cambiado, sin recargar la página, así que el formulario conserva lo escrito.',
      hints: [
        'Vuelve al experimento del paso 4.',
        'La H de HMR viene de «hot»: en caliente, sin apagar nada.',
        'Solo cambia el módulo modificado; el resto de la página se queda como estaba.',
      ],
    },
    {
      question: 'Si en desarrollo Vite no empaqueta, ¿para qué sirve npm run build?',
      options: [
        'Para arrancar el servidor de desarrollo más deprisa',
        'Para nada: es opcional',
        'Para generar en dist/ archivos optimizados que publicar',
      ],
      answer: 2,
      explanation:
        'En producción conviene entregar pocos archivos optimizados. npm run build los genera en la carpeta dist/, que es la que se publica.',
      hints: [
        'Piensa en qué necesita un servidor de verdad cuando publicas tu web.',
        'El paso 5 lo menciona.',
        'Busca la opción que habla de la carpeta dist/.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Vite arranca al instante porque no empaqueta antes de servir: entrega cada módulo cuando el navegador lo pide, y con HMR actualiza solo lo que cambia.',
    liveDemo:
      'Paso 1: lanza la carrera y comenta qué carril termina antes. Paso 3: lleva el deslizador a 1000. Paso 4: escribe un nombre en las dos páginas antes de cambiar el color.',
    commonMistake:
      'Pensar que Vite nunca empaqueta. En desarrollo no lo hace, pero npm run build sí genera un paquete optimizado para producción.',
    minutes: 8,
  },
  unlocks: 2,
}
