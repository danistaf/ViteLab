import type { Lesson } from '../../engine/types'
import {
  CABECERA_PARTIAL,
  INDEX_L40,
  INDEX_L41,
  PIE_PARTIAL,
  SERVICIOS_L41,
  VITE_CONFIG_INJECT,
} from '../shared/pagesProject'

const INSTALL = 'npm install -D vite-plugin-html-inject'

/**
 * Lección 41 · Includes con un plugin (Vite no los trae de serie)
 *
 * Hechos usados (código de vite-plugin-html-inject 1.2.0 y Vite 8.4.1 real, 6 dic 2026):
 * - Vite no incluye HTML dentro de HTML. vite-plugin-html-inject lo hace: <load src="…" />
 *   se sustituye por el contenido del archivo, en dev y en el build. Sin dependencias:
 *   npm instala 1 paquete.
 * - Una ruta sin "." delante es relativa a la raíz del proyecto.
 * - Si falta el archivo: «injectHTML: ENOENT: no such file or directory» (error 500 en dev;
 *   el build falla).
 * - Al cambiar un archivo incluido, el plugin pide una recarga completa de la página.
 * - El contenido se pega tal cual: no se vuelve a sangrar.
 * Alternativa estudiada: vite-plugin-handlebars 2.0.3 (plantillas Handlebars, más potente).
 */
export const lesson41: Lesson = {
  id: 41,
  phase: 12,
  title: 'Includes con un plugin',
  track: 'core',
  objective:
    'Escribir la cabecera y el pie una sola vez e incluirlos en cada página con vite-plugin-html-inject.',
  steps: [
    {
      text: 'Vite no trae includes de serie: transforma el HTML, pero no sabe meter un archivo dentro de otro. Para eso hay plugins. Usaremos vite-plugin-html-inject, pequeño y sin dependencias.',
    },
    {
      text: `Instálalo con ${INSTALL} y actívalo en vite.config.js: import injectHTML from 'vite-plugin-html-inject' y añade injectHTML() a plugins.`,
    },
    {
      text: 'Lleva la cabecera completa (de <header> a </header>) a un archivo nuevo, src/partials/cabecera.html. En cada página, en su lugar, escribe <load src="src/partials/cabecera.html" />. Haz lo mismo con el pie en src/partials/pie.html.',
      visual: 'html-includes',
    },
    {
      text: 'Compara las dos columnas: tú escribes <load />, y el navegador recibe la cabecera completa. El plugin la pega tal cual, sin volver a sangrarla. Si cambias cabecera.html, la página se recarga con el cambio.',
      visual: 'html-includes',
    },
    {
      text: 'Si te equivocas de ruta, el plugin no encuentra el archivo: en dev ves un error 500 (injectHTML: ENOENT…) y el build falla. Sin el plugin en vite.config.js, <load /> llega al navegador, que no lo entiende y no muestra nada.',
      visual: 'html-includes',
    },
  ],
  startState: { from: 'lesson-end', lesson: 40, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 41,
    run: [
      { type: 'command', input: INSTALL },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_INJECT },
      { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_PARTIAL },
      { type: 'write', path: 'src/partials/pie.html', content: PIE_PARTIAL },
      { type: 'write', path: 'index.html', content: INDEX_L41 },
      { type: 'write', path: 'servicios.html', content: SERVICIOS_L41 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Cabecera copiada', filename: 'index.html', content: INDEX_L40 },
    right: { label: 'Con includes', filename: 'index.html', content: INDEX_L41 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'index.html',
    prompt:
      'Instala y activa vite-plugin-html-inject, lleva la cabecera a src/partials/cabecera.html y cámbiala por <load src="src/partials/cabecera.html" /> en index.html y en servicios.html.',
    validator:
      'installed:vite-plugin-html-inject && file-matches:vite.config.js::^\\s*import\\s+injectHTML\\s+from\\s+[\'"]vite-plugin-html-inject[\'"] && file-matches:vite.config.js::plugins\\s*:\\s*\\[[^\\]]*injectHTML\\(\\) && file-matches:src/partials/cabecera.html::<header class="cabecera">[\\s\\S]*<nav class="menu" && matches:<load src="src/partials/cabecera\\.html"\\s*/> && not-matches:<header && file-matches:servicios.html::<load src="src/partials/cabecera\\.html"\\s*/> && file-not-matches:servicios.html::<header',
    hints: [
      `Primero la terminal: ${INSTALL}. Después, en vite.config.js: import injectHTML from 'vite-plugin-html-inject' y plugins: [injectHTML(), …].`,
      'Crea src/partials/cabecera.html y pega dentro todo el bloque <header class="cabecera">…</header> de index.html.',
      'En index.html y en servicios.html, borra el <header>…</header> y escribe en su lugar: <load src="src/partials/cabecera.html" />',
    ],
    solution: {
      explanation:
        'La cabecera vive ahora en un solo archivo. La solución también lleva el pie a src/partials/pie.html. Abre la vista previa: las dos páginas se ven igual que antes.',
      actions: [
        { type: 'command', input: INSTALL },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_INJECT },
        { type: 'write', path: 'src/partials/cabecera.html', content: CABECERA_PARTIAL },
        { type: 'write', path: 'src/partials/pie.html', content: PIE_PARTIAL },
        { type: 'write', path: 'index.html', content: INDEX_L41 },
        { type: 'write', path: 'servicios.html', content: SERVICIOS_L41 },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué hace Vite con <load src="…" /> si no tiene ningún plugin de includes?',
      options: [
        'Lo sustituye por el archivo',
        'Da un error al arrancar',
        'Nada: llega al navegador, que no lo entiende',
      ],
      answer: 2,
      explanation:
        'Vite no trae includes de serie. <load> no es HTML estándar: el navegador lo ignora y no se ve la cabecera.',
      hints: ['Vuelve al paso 5.', 'Vite no conoce <load>.', 'El navegador tampoco.'],
    },
    {
      question:
        'Escribes <load src="src/partials/cabeza.html" /> y el archivo no existe. ¿Qué pasa en dev?',
      options: [
        'Error 500 con injectHTML: ENOENT…',
        'La página sale sin cabecera, sin avisar',
        'Vite crea el archivo vacío',
      ],
      answer: 0,
      explanation:
        'El plugin no encuentra el archivo y lanza un error. En el build también falla: mejor enterarse pronto.',
      hints: ['Vuelve al paso 5.', 'ENOENT significa «no existe».', 'Es un error del servidor.'],
    },
    {
      question: 'Cambias el menú en src/partials/cabecera.html. ¿En cuántas páginas cambia?',
      options: ['Solo en index.html', 'En todas las que lo incluyen', 'En ninguna hasta el build'],
      answer: 1,
      explanation:
        'Esa es la ventaja: un único archivo y un cambio. En dev, la página se recarga al guardar.',
      hints: ['Vuelve al paso 4.', 'Cuenta los <load />.', 'Un archivo, muchas páginas.'],
    },
  ],
  presenter: {
    keyIdea:
      'Vite no tiene includes: un plugin sustituye <load /> por el archivo, así la cabecera se escribe una vez.',
    liveDemo:
      'Con npm run dev, cambia el texto de cabecera.html y enseña que las dos páginas cambian. Después escribe mal la ruta para ver el error 500.',
    commonMistake:
      'Olvidar añadir injectHTML() a plugins después de instalarlo: <load /> llega tal cual al navegador y la cabecera desaparece.',
    minutes: 15,
  },
  unlocks: 42,
}
