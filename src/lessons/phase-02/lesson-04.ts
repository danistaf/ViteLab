import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import type { Lesson } from '../../engine/types'
import {
  courseIndexHtml,
  courseMainJs,
  courseStyleCss,
  TEMPLATE_LEFTOVERS,
} from '../shared/projects'

const FINAL_INDEX = courseIndexHtml({ script: '/src/js/main.js' })
const FINAL_MAIN = courseMainJs('../css/style.css')

/**
 * Lección 4 · Limpiar la plantilla y fijar la estructura
 * Desde aquí la estructura no cambia (PROMPT §6): index.html, public/, src/css/, src/js/
 * y src/assets/images/.
 *
 * La lección empieza con el contenido de demostración ya sustituido por una página mínima
 * en español (DECISIONES D40); el alumno borra los restos y coloca cada archivo en su carpeta.
 */
export const lesson04: Lesson = {
  id: 4,
  phase: 2,
  title: 'Limpiar la plantilla y fijar la estructura',
  track: 'core',
  objective:
    'Dejar el proyecto limpio y con la estructura definitiva del curso: index.html, public/, src/css/, src/js/ y src/assets/images/.',
  steps: [
    {
      text: 'La plantilla trae una demo: contador, logos y una imagen. Ya hemos cambiado su contenido por una página mínima en español. Quedan dos tareas: borrar lo que sobra y ordenar las carpetas.',
    },
    {
      text: 'Esta es la estructura del curso. Nada cambiará de sitio después. Clasifica los archivos de ejemplo: cada acierto te dice por qué.',
      visual: 'folder-structure',
    },
    {
      text: 'public/ frente a src/assets/: lo de public/ se copia a dist/ sin tocar y con su nombre, como favicon.svg o robots.txt. Lo de src/ pasa por Vite: lo optimiza y le pone hash.',
      visual: 'folder-structure',
    },
    {
      text: 'Al mover un archivo cambian las rutas que apuntan a él. index.html carga /src/js/main.js, y main.js importa ../css/style.css: sube un nivel desde js/ y entra en css/.',
    },
    {
      text: 'En el panel Proyecto tienes «+ Archivo», «+ Carpeta», «Mover o renombrar» y «Borrar». Selecciona primero el archivo en el árbol. Si algo sale mal, «Reiniciar lección» lo deja como al principio.',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 3,
    patch: {
      add: {
        'index.html': { kind: 'text', content: courseIndexHtml({ script: '/src/main.js' }) },
        'src/main.js': { kind: 'text', content: courseMainJs('./style.css') },
        'src/style.css': { kind: 'text', content: courseStyleCss() },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 4,
    patch: {
      remove: [...TEMPLATE_LEFTOVERS, 'src/main.js', 'src/style.css'],
      add: {
        'index.html': { kind: 'text', content: FINAL_INDEX },
        'src/js/main.js': { kind: 'text', content: FINAL_MAIN },
        'src/css/style.css': { kind: 'text', content: courseStyleCss() },
        'src/assets/images': { kind: 'dir' },
      },
    },
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Plantilla',
      filename: 'src/main.js',
      content: (VANILLA_TEMPLATE['src/main.js'] as { content: string }).content,
    },
    right: { label: 'Curso', filename: 'src/js/main.js', content: FINAL_MAIN },
    control: 'toggle',
    highlight: ['filename', 'size', 'lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'index.html',
    prompt:
      'Limpia y ordena el proyecto: borra src/counter.js, los tres archivos de src/assets/ y public/icons.svg; mueve main.js a src/js/ y style.css a src/css/; crea src/assets/images/ y arregla las dos rutas que se rompen.',
    validator: [
      ...TEMPLATE_LEFTOVERS.map((p) => `file-missing:${p}`),
      'file-exists:src/js/main.js',
      'file-exists:src/css/style.css',
      'file-missing:src/main.js',
      'file-missing:src/style.css',
      'dir-exists:src/assets/images',
      'no-broken-refs',
      'reachable:src/js/main.js',
      'reachable:src/css/style.css',
    ].join(' && '),
    hints: [
      'Ve por partes: primero borra, después mueve, después crea la carpeta y al final arregla las rutas. «Comprobar» te dice qué falta.',
      'Para mover, selecciona src/main.js y en «Mover o renombrar» escribe src/js/main.js. Las carpetas que no existen se crean solas.',
      'Rutas: en index.html, src="/src/js/main.js". En src/js/main.js, import \'../css/style.css\'.',
    ],
    solution: {
      explanation:
        'Se borran los restos de la demo, cada archivo va a su carpeta y se corrigen las dos rutas: index.html apunta a /src/js/main.js y main.js importa ../css/style.css, porque desde src/js/ hay que subir un nivel para entrar en src/css/.',
      actions: [
        { type: 'remove', path: 'src/counter.js' },
        { type: 'remove', path: 'src/assets' },
        { type: 'remove', path: 'public/icons.svg' },
        { type: 'move', from: 'src/main.js', to: 'src/js/main.js' },
        { type: 'move', from: 'src/style.css', to: 'src/css/style.css' },
        { type: 'mkdir', path: 'src/assets/images' },
        { type: 'write', path: 'index.html', content: FINAL_INDEX },
        { type: 'write', path: 'src/js/main.js', content: FINAL_MAIN },
      ],
    },
  },
  verification: [
    {
      question:
        'Quieres que robots.txt llegue a dist/ con ese nombre exacto y sin cambios. ¿Dónde lo guardas?',
      options: ['En src/assets/images/', 'En public/', 'En src/js/'],
      answer: 1,
      explanation:
        'Lo que está en public/ se copia tal cual a la raíz de dist/, sin hash. Los buscadores piden /robots.txt con ese nombre.',
      hints: [
        'Vuelve al paso 3.',
        '¿Qué carpeta no pasa por el procesado de Vite?',
        'La misma carpeta en la que vive favicon.svg.',
      ],
    },
    {
      question: 'Mueves style.css a src/css/ pero no cambias el import de main.js. ¿Qué ocurre?',
      options: [
        'main.js sigue buscando ./style.css, que ya no existe: Vite muestra un error y la página pierde los estilos',
        'Vite encuentra el archivo en su nueva carpeta',
        'Nada: las rutas se actualizan solas',
      ],
      answer: 0,
      explanation:
        'Las rutas son texto dentro de tus archivos. Si el archivo cambia de sitio, hay que corregir cada ruta que apunta a él.',
      hints: [
        'Lee el paso 4.',
        '¿Quién cambia el texto del import si no lo haces tú?',
        'Una ruta a un archivo que no existe es una ruta rota.',
      ],
    },
    {
      question: 'Desde src/js/main.js, ¿cómo importas src/css/style.css?',
      options: [
        "import './css/style.css'",
        "import 'src/css/style.css'",
        "import '../css/style.css'",
      ],
      answer: 2,
      explanation:
        '../ sube de src/js/ a src/ y css/style.css entra en la carpeta de estilos. Una ruta sin ./ ni ../ en un import se buscaría en node_modules.',
      hints: [
        'Empieza en la carpeta de main.js: src/js/.',
        'Para llegar a src/css/ primero hay que subir un nivel.',
        'Subir un nivel se escribe ../',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Una estructura fija desde el principio: public/ para lo que se copia tal cual y src/ (css, js, assets/images) para lo que procesa Vite. Mover un archivo obliga a corregir sus rutas.',
    liveDemo:
      'Mueve style.css a src/css/ sin tocar el import y enseña la vista previa sin estilos y el aviso 404. Después corrige el import y comprueba que vuelve.',
    commonMistake:
      'Escribir el import como src/css/style.css o ./css/style.css desde src/js/main.js, o guardar en public/ imágenes que usa el código.',
    minutes: 12,
  },
  unlocks: 5,
}
