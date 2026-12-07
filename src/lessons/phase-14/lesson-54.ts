import { MAIN_JS_L54, MAIN_JS_L54_START } from '../../content/perfFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 54 · Core Web Vitals
 *
 * Hechos usados (web.dev; Lighthouse 13.7.0 real del 7 dic 2026, scratch cap14):
 * - LCP (carga): bueno ≤ 2,5 s, a mejorar ≤ 4 s. INP (respuesta): bueno ≤ 200 ms, a mejorar
 *   ≤ 500 ms. CLS (estabilidad): bueno ≤ 0,1, a mejorar ≤ 0,25. Google mira el percentil 75 de
 *   las visitas reales.
 * - Lighthouse mide en laboratorio: LCP y CLS sí; INP necesita interacciones de personas, y en su
 *   lugar da Total Blocking Time.
 * - Proyecto del curso (móvil): LCP 1,1 s, CLS 0, TBT 0 ms. El elemento LCP es la portada que
 *   inserta main.js.
 * - Sin width ni height en la portada: falla unsized-images en las dos ejecuciones; el CLS medido
 *   fue 0 en una y 0,066 en otra (en localhost la imagen llega muy rápido).
 * - Con fetchpriority="high": «fetchpriority=high applied» pasa; «Request is discoverable in
 *   initial document» sigue sin pasar, porque la imagen la escribe el JavaScript.
 * - La biblioteca web-vitals (6.2.3) mide las tres métricas en visitas reales.
 */
export const lesson54: Lesson = {
  id: 54,
  phase: 14,
  title: 'Core Web Vitals',
  track: 'advanced',
  objective:
    'Conocer LCP, INP y CLS, sus umbrales, y corregir en el proyecto lo que los empeora: imágenes sin dimensiones y una imagen principal sin prioridad.',
  steps: [
    {
      text: 'Core Web Vitals son las tres métricas con las que Google mide la experiencia real de una página: LCP (cuánto tarda en verse lo principal), INP (cuánto tarda en responder cuando la tocas) y CLS (cuánto se mueve el contenido mientras carga).',
      visual: 'web-vitals',
    },
    {
      text: 'Cada una tiene un umbral: LCP bueno hasta 2,5 s, INP hasta 200 ms y CLS hasta 0,1. Google mira el 75 % de las visitas reales: una página aprueba si tres de cada cuatro visitas están en verde en las tres.',
      visual: 'web-vitals',
    },
    {
      text: 'Un compañero ha quitado width y height de la imagen de portada en main.js, «porque el CSS ya le da el ancho». Sin ellas, el navegador no sabe qué alto reservar: pinta el texto, llega la imagen y empuja todo hacia abajo. Eso es CLS. Lighthouse avisa con «Image elements do not have explicit width and height».',
      visual: 'web-vitals',
    },
    {
      text: 'Vuelve a poner width="1600" height="900" en la etiqueta <img>. Con height: auto en el CSS, el navegador usa esa proporción para reservar el hueco y nada se mueve. En localhost la imagen llega tan rápido que el CLS medido varía (0 y 0,066 en dos ejecuciones reales); en un móvil con mala red, el salto se nota.',
      visual: 'web-vitals',
    },
    {
      text: 'LCP: la portada es el elemento más grande, el que cuenta. Añádele fetchpriority="high" para que el navegador la pida antes que otras cosas. Lighthouse lo reconoce, pero sigue avisando de que la imagen no está en el HTML inicial: la escribe main.js. Ponerla directamente en index.html sería la mejora siguiente.',
      visual: 'web-vitals',
    },
    {
      text: 'INP solo se puede medir con personas usando la página; Lighthouse da en su lugar el Total Blocking Time (0 ms en el proyecto). Para medir las tres métricas en visitas reales existe la biblioteca web-vitals: import { onCLS, onINP, onLCP } from "web-vitals" y, por ejemplo, onLCP(console.log).',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 53,
    patch: { add: { 'src/js/main.js': { kind: 'text', content: MAIN_JS_L54_START } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 54,
    run: [
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L54 },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: { type: 'visual', visual: 'web-vitals' },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt:
      'Corrige la imagen de portada en src/js/main.js: vuelve a ponerle width="1600" y height="900" y añádele fetchpriority="high". Después haz npm run build.',
    validator: 'cwv:cls && cwv:lcp',
    hints: [
      'Busca <img class="portada" … /> en el HTML que escribe main.js.',
      'Antes de />, añade width="1600" height="900": es el tamaño real de portada.jpg.',
      'Y después fetchpriority="high". Guarda y ejecuta npm run build.',
    ],
    solution: {
      explanation:
        'Con las dimensiones, el navegador reserva el hueco de la imagen y no hay salto (CLS). Con fetchpriority="high" la pide con prioridad (LCP). Lighthouse da 100 en todo (medición real).',
      actions: [
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L54 },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué mide CLS?',
      options: [
        'Lo que tarda en cargar la imagen más grande',
        'Cuánto se desplaza el contenido visible mientras la página carga',
        'Lo que tarda la página en responder a un clic',
      ],
      answer: 1,
      explanation: 'Cumulative Layout Shift: la suma de los saltos inesperados. Bueno, hasta 0,1.',
      hints: ['Vuelve al paso 1.', 'Layout shift = desplazamiento.', 'El texto que salta.'],
    },
    {
      question: '¿Por qué width y height en <img> evitan el salto si el CSS ya pone width: 100%?',
      options: [
        'Porque fijan el tamaño en píxeles y el CSS deja de funcionar',
        'Porque hacen que la imagen pese menos',
        'Porque el navegador calcula con ellas la proporción y reserva el alto antes de que llegue la imagen',
      ],
      answer: 2,
      explanation:
        'Con height: auto, el navegador usa width y height como proporción (16:9 aquí) y deja el hueco desde el principio.',
      hints: ['Vuelve al paso 4.', '¿Qué no sabe el navegador sin ellas?', 'El alto.'],
    },
    {
      question: 'Lighthouse no da INP. ¿Por qué?',
      options: [
        'Porque INP necesita interacciones reales de personas; en el laboratorio se usa Total Blocking Time',
        'Porque INP ya no existe',
        'Porque la página no tiene JavaScript',
      ],
      answer: 0,
      explanation:
        'INP mide la respuesta a clics y toques reales. Para medirlo en visitas reales está web-vitals.',
      hints: ['Vuelve al paso 6.', '¿Quién hace clic en el laboratorio?', 'TBT.'],
    },
  ],
  presenter: {
    keyIdea:
      'LCP, INP y CLS miden carga, respuesta y estabilidad. Dimensiones en las imágenes y prioridad en la principal son dos arreglos baratos y muy rentables.',
    liveDemo:
      'Enseña en la visual el salto de la portada sin dimensiones, corrígelo, añade fetchpriority y explica por qué Lighthouse sigue pidiendo que la imagen esté en el HTML inicial.',
    commonMistake:
      'Quitar width y height porque «ya lo hace el CSS», poner loading="lazy" a la imagen principal o creer que el CLS de localhost es el de un móvil real.',
    minutes: 20,
  },
  unlocks: 55,
}
