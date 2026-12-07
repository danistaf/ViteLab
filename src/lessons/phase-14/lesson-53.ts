import { INDEX_HTML_L53, SERVICIOS_HTML_L53, STYLE_CSS_L53 } from '../../content/perfFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 53 · Lighthouse
 *
 * Hechos usados (Lighthouse 13.7.0 real, 7 dic 2026, contra `vite preview` del proyecto del
 * curso con Chrome sin ventana; scratch cap14/lh-*.json):
 * - Al final de la 52: Performance 100, Accessibility 94, Best Practices 100, SEO 91 y
 *   Agentic Browsing 100 (móvil). Fallan meta-description y color-contrast: los enlaces del
 *   menú, blancos sobre #cb5e30, tienen un contraste de 4,05 y se piden 4,5.
 * - Con meta description en las dos páginas: SEO 100. Con el fondo del menú en
 *   rgb(0 0 0 / 0.2): Accessibility 100. Con las dos cosas, todo a 100.
 * - El informe de móvil simula un Moto G Power con red y CPU lentas; el de escritorio, no.
 * - Las mediciones son de localhost: en GitHub Pages los tiempos serían otros.
 */
export const lesson53: Lesson = {
  id: 53,
  phase: 14,
  title: 'Lighthouse',
  track: 'advanced',
  objective:
    'Auditar el sitio construido con Lighthouse, entender sus cinco categorías y corregir los dos fallos que encuentra en el proyecto.',
  steps: [
    {
      text: 'Lighthouse es la auditoría que viene con Chrome (DevTools, pestaña Lighthouse). Carga la página, la mide y da una nota de 0 a 100 en cinco categorías: Performance, Accessibility, Best Practices, SEO y Agentic Browsing (si los agentes de IA pueden recorrer bien la página; Lighthouse avisa de que esta categoría todavía está en desarrollo).',
      visual: 'lighthouse-report',
    },
    {
      text: 'Audita siempre el build, no el servidor de desarrollo: npm run build y npm run preview, y Lighthouse sobre http://localhost:4173/mi-web/. En dev, Vite sirve los módulos sin empaquetar ni minificar y las notas no se parecen a las de la web publicada.',
    },
    {
      text: 'La visual enseña el informe real del proyecto tal como está: Performance 100, pero Accessibility 94 y SEO 91. Cada nota baja por auditorías concretas que no pasan, y Lighthouse dice cuáles.',
      visual: 'lighthouse-report',
    },
    {
      text: 'SEO: «Document does not have a meta description». Los buscadores usan esa frase como resumen de la página. Añade en el <head> de index.html y de servicios.html una etiqueta <meta name="description" content="…" /> con una frase que describa la web.',
      visual: 'lighthouse-report',
    },
    {
      text: 'Accesibilidad: los enlaces del menú son blancos sobre un fondo blanco translúcido encima del naranja de la cabecera. El color que resulta, #cb5e30, da un contraste de 4,05:1, y el mínimo para texto normal es 4,5:1. Oscurece el fondo del menú: en el bloque @supports de style.css, cambia rgb(255 255 255 / 0.15) por rgb(0 0 0 / 0.2).',
      visual: 'lighthouse-report',
    },
    {
      text: 'Las notas de Performance varían de una ejecución a otra y dependen del ordenador y de la red: compara siempre en las mismas condiciones. Las de Accessibility y SEO dependen solo del código, por eso se pueden corregir con seguridad.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 52, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 53,
    run: [
      { type: 'write', path: 'index.html', content: INDEX_HTML_L53 },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_HTML_L53 },
      { type: 'write', path: 'src/css/style.css', content: STYLE_CSS_L53 },
      { type: 'command', input: 'npm run build' },
    ],
  },
  demo: { type: 'visual', visual: 'lighthouse-report' },
  challenge: {
    type: 'edit-file',
    file: 'index.html',
    prompt:
      'Consigue un 100 en SEO y en Accessibility: añade una meta description a index.html y a servicios.html y sube el contraste de los enlaces del menú a 4,5:1 o más. Después haz npm run build.',
    validator: 'lighthouse:seo && lighthouse:accessibility',
    hints: [
      'En el <head>, antes de <title>: <meta name="description" content="Mi web: un proyecto creado paso a paso con Vite." />. En las dos páginas.',
      'En src/css/style.css, dentro de @supports (backdrop-filter: blur(8px)), el fondo de .menu es rgb(255 255 255 / 0.15).',
      'Cámbialo por rgb(0 0 0 / 0.2): el fondo queda más oscuro y el texto blanco destaca más. La visual calcula el contraste.',
    ],
    solution: {
      explanation:
        'Con la meta description en las dos páginas y el fondo del menú más oscuro, Lighthouse da 100 en las cinco categorías (medición real con el proyecto del curso).',
      actions: [
        { type: 'write', path: 'index.html', content: INDEX_HTML_L53 },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_HTML_L53 },
        { type: 'write', path: 'src/css/style.css', content: STYLE_CSS_L53 },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question: '¿Por qué se audita con npm run preview y no con npm run dev?',
      options: [
        'Porque dev no tiene Lighthouse',
        'Porque preview sirve el build, que es lo que se publica; dev sirve los módulos sin empaquetar',
        'Porque preview es más lento y se nota más',
      ],
      answer: 1,
      explanation:
        'Lo que importa es la web publicada: minificada, empaquetada y con hash. Eso es dist/.',
      hints: ['Vuelve al paso 2.', '¿Qué carpeta se publica?', 'dist/.'],
    },
    {
      question: 'Lighthouse dice que el contraste es 4,05:1. ¿Qué significa?',
      options: [
        'Que el texto es demasiado grande',
        'Que el color del texto y el del fondo se parecen demasiado: para texto normal hacen falta 4,5:1',
        'Que la imagen pesa 4,05 kB',
      ],
      answer: 1,
      explanation:
        'Es la relación de luminosidad entre texto y fondo (WCAG). Con poco contraste, mucha gente no lo lee bien.',
      hints: ['Vuelve al paso 5.', 'Texto blanco sobre naranja claro.', 'El mínimo es 4,5.'],
    },
    {
      question:
        'Pasas Lighthouse dos veces sin cambiar nada y Performance da 100 y 99. ¿Qué ocurre?',
      options: [
        'Es normal: las métricas de rendimiento varían un poco en cada medición',
        'Algo se ha roto entre una ejecución y otra',
        'Lighthouse tiene un error',
      ],
      answer: 0,
      explanation:
        'Las mediciones de rendimiento dependen del momento. Compara en las mismas condiciones y fíjate en las tendencias.',
      hints: ['Vuelve al paso 6.', '¿Qué depende solo del código?', 'Performance mide tiempos.'],
    },
  ],
  presenter: {
    keyIdea:
      'Lighthouse audita el build. Accessibility y SEO se arreglan en el código; Performance hay que medirla siempre en las mismas condiciones.',
    liveDemo:
      'Enseña el informe real con 94 y 91, añade la meta description, cambia el fondo del menú y vuelve a la visual: todo a 100. Si puedes, pásalo de verdad en Chrome sobre npm run preview.',
    commonMistake:
      'Auditar npm run dev, perseguir el 100 de Performance en localhost o arreglar el contraste cambiando solo el color de una página.',
    minutes: 20,
  },
  unlocks: 54,
}
