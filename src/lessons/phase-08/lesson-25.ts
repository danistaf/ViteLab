import type { Lesson } from '../../engine/types'
import { VITE_CONFIG_OPTIMIZER, VITE_CONFIG_PAGES } from '../shared/projects'

const INSTALL = 'npm install -D vite-plugin-image-optimizer sharp svgo'

/**
 * Lección 25 · Optimización automática
 *
 * Hechos usados (README de vite-plugin-image-optimizer 2.0.3 y builds reales de Vite 8.4.1
 * con sharp 0.35.6 y svgo 4.1.0, 6 dic 2026):
 * - sharp y svgo no se instalan con el plugin: hay que instalarlos aparte.
 * - Por defecto el plugin es sin pérdida (JPEG calidad 100): logo.png baja de 6,07 a 2,09 kB,
 *   pero portada.jpg subiría a 504,62 kB y se queda como estaba («skipped»).
 * - Con jpg: { quality: 75 }, portada.jpg baja de 253,95 a 74,18 kB (-71 %); en total, 68 %.
 * - El plugin actúa en el build (apply: 'build'), también sobre public/.
 */
export const lesson25: Lesson = {
  id: 25,
  phase: 8,
  title: 'Optimización automática',
  track: 'core',
  objective:
    'Reducir el peso de las imágenes en cada build con un plugin, y saber elegir entre optimizar sin pérdida y con pérdida.',
  steps: [
    {
      text: 'La foto de portada pesa 260 kB y Vite la copia tal cual. Optimizarla a mano con cada cambio es fácil de olvidar. Un plugin puede hacerlo en cada npm run build.',
      visual: 'image-optimizer',
    },
    {
      text: `vite-plugin-image-optimizer comprime las imágenes con sharp (fotos) y SVGO (SVG). Los dos se instalan aparte, en la misma orden: ${INSTALL}.`,
    },
    {
      text: 'Se activa en vite.config.js: importa ViteImageOptimizer y añádelo a plugins. Sin opciones es sin pérdida: el logo baja un 66 %, pero la foto «optimizada» pesaría el doble, así que el plugin la deja como estaba (skipped).',
      visual: 'image-optimizer',
    },
    {
      text: 'Para fotos conviene compresión con pérdida: jpg: { quality: 75 } deja portada.jpg en 75,95 kB, casi invisible a simple vista. El plugin solo trabaja en el build: en dev ves el original.',
      visual: 'image-optimizer',
    },
  ],
  startState: { from: 'lesson-end', lesson: 24, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 25,
    run: [
      { type: 'command', input: INSTALL },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_OPTIMIZER },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Sin optimizar', filename: 'vite.config.js', content: VITE_CONFIG_PAGES },
    right: { label: 'Con el plugin', filename: 'vite.config.js', content: VITE_CONFIG_OPTIMIZER },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      'Haz que el build comprima las imágenes: instala el plugin con sharp y svgo, y añade ViteImageOptimizer a plugins con calidad 75 para los JPEG.',
    validator:
      'installed:vite-plugin-image-optimizer && installed:sharp && installed:svgo && matches:^\\s*import\\s*\\{\\s*ViteImageOptimizer\\s*\\}\\s*from\\s*[\'"]vite-plugin-image-optimizer[\'"] && matches:plugins\\s*:\\s*\\[[^\\]]*ViteImageOptimizer\\s*\\( && matches:\\bjpg\\s*:\\s*\\{[^}]*quality\\s*:\\s*75\\b',
    hints: [
      `Primero la terminal: ${INSTALL}`,
      "En vite.config.js, arriba: import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'",
      'Dentro de defineConfig, después de base: plugins: [ViteImageOptimizer({ jpg: { quality: 75 } })],',
    ],
    solution: {
      explanation:
        'Ejecuta npm run build: portada-….jpg pasa de 260,04 a 75,95 kB y, al final, el plugin resume lo que ha ahorrado (68 %).',
      actions: [
        { type: 'command', input: INSTALL },
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_OPTIMIZER },
      ],
    },
  },
  verification: [
    {
      question: 'Con ViteImageOptimizer() sin opciones, ¿qué pasa con portada.jpg?',
      options: [
        'Baja a la mitad',
        'Se queda igual: sin pérdida pesaría más, y el plugin la deja como estaba',
        'Se convierte en WebP',
      ],
      answer: 1,
      explanation:
        'Las opciones por defecto no pierden calidad (JPEG al 100 %). Con una foto ya comprimida eso aumenta el peso, y el plugin lo detecta: «skipped».',
      hints: [
        'Vuelve al paso 3.',
        'Mira la salida «ViteImageOptimizer()» de la visual.',
        'Busca la palabra skipped.',
      ],
    },
    {
      question: '¿Cuándo comprime las imágenes el plugin?',
      options: ['Al guardar el archivo', 'En npm run dev', 'En npm run build'],
      answer: 2,
      explanation:
        'Funciona solo en el build. En dev el navegador recibe el original, que se carga rápido en local.',
      hints: [
        'Vuelve al paso 4.',
        '¿Dónde aparece su resumen?',
        'Mira la terminal tras construir.',
      ],
    },
    {
      question: '¿Por qué hay que instalar sharp y svgo además del plugin?',
      options: [
        'Porque el plugin no los incluye: los usa si están instalados',
        'Porque Vite los necesita siempre',
        'No hace falta: vienen con Vite',
      ],
      answer: 0,
      explanation:
        'El plugin delega en ellos: sharp para JPEG, PNG, WebP y AVIF, y SVGO para SVG. Así puedes instalar solo el que necesites.',
      hints: ['Vuelve al paso 2.', 'Mira package.json.', 'Cada uno hace un tipo de imagen.'],
    },
  ],
  presenter: {
    keyIdea:
      'Vite no optimiza imágenes; un plugin lo hace en cada build. Para fotos, compresión con pérdida (calidad 70-80).',
    liveDemo:
      'En la visual, pasa de «Sin plugin» a «ViteImageOptimizer()» y a «jpg: { quality: 75 }». Después haz el reto y ejecuta npm run build para ver el resumen del plugin.',
    commonMistake:
      'Instalar solo el plugin: el build termina, pero el plugin avisa «errors during optimization» (no encuentra sharp) y deja las fotos sin comprimir. O dejar las opciones por defecto y creer que la foto ya está optimizada.',
    minutes: 12,
  },
  unlocks: 26,
}
