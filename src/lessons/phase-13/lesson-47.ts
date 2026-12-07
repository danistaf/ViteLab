import {
  PACKAGE_JSON_L47,
  PRETTIERRC,
  PRETTIER_BEFORE,
  PRETTIER_WRITTEN,
} from '../../content/qualityFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 47 · Prettier
 *
 * Hechos usados (ejecuciones reales con Prettier 3.10.2 sobre el final de la lección 46,
 * 7 dic 2026; documentación de prettier.io):
 * - npm install -D --save-exact prettier: «added 1 package»; package.json guarda "3.10.2" sin ^.
 *   La documentación lo recomienda: una versión nueva puede cambiar el formato.
 * - Sin configuración, npx prettier --check . marca 10 archivos (por defecto usa comillas
 *   dobles, punto y coma y líneas de 80 caracteres).
 * - Con .prettierrc { semi: false, singleQuote: true, printWidth: 100 } marca 3:
 *   servicios.html, src/css/style.css y vite.config.js. --write los arregla y después check
 *   dice «All matched files use Prettier code style!».
 * - Prettier respeta .gitignore: no toca node_modules ni dist.
 */
export const lesson47: Lesson = {
  id: 47,
  phase: 13,
  title: 'Prettier',
  track: 'advanced',
  objective:
    'Dejar que Prettier dé el mismo formato a todo el proyecto, para no discutir de espacios ni de comillas.',
  steps: [
    {
      text: 'ESLint busca errores; Prettier se ocupa de la forma: sangrías, comillas, saltos de línea, espacios. Rehace cada archivo con un estilo fijo, así todo el equipo escribe igual sin pensarlo.',
    },
    {
      text: 'Se instala con la versión exacta: npm install -D --save-exact prettier. En package.json queda "prettier": "3.10.2", sin ^. Una versión nueva puede cambiar el formato, y no quieres que eso pase sin darte cuenta.',
    },
    {
      text: 'npx prettier --check . revisa sin tocar nada. Sin configuración marca 10 archivos de tu proyecto: Prettier usa por defecto comillas dobles, punto y coma y líneas de 80 caracteres, y el curso escribe de otra forma.',
    },
    {
      text: 'El estilo del proyecto va en .prettierrc: { "semi": false, "singleQuote": true, "printWidth": 100 }. Ahora --check solo marca 3 archivos. Esto es lo que cambiaría en tu proyecto:',
      visual: 'prettier-diff',
    },
    {
      text: 'npx prettier --write . los arregla y lista cada archivo; los que ya estaban bien llevan «(unchanged)». Guárdalo como script: "format": "prettier --write .". Prettier respeta .gitignore, así que no toca node_modules ni dist.',
      visual: 'prettier-diff',
    },
  ],
  startState: { from: 'lesson-end', lesson: 46, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 47,
    run: [
      { type: 'command', input: 'npm install -D --save-exact prettier' },
      { type: 'write', path: '.prettierrc', content: PRETTIERRC },
      { type: 'write', path: 'package.json', content: PACKAGE_JSON_L47 },
      { type: 'command', input: 'npm run format' },
    ],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Antes de Prettier',
      filename: 'vite.config.js',
      content: PRETTIER_BEFORE['vite.config.js']!,
    },
    right: {
      label: 'Después de prettier --write',
      filename: 'vite.config.js',
      content: PRETTIER_WRITTEN['vite.config.js']!,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: '.prettierrc',
    prompt:
      'Instala Prettier con la versión exacta, crea .prettierrc con el estilo del curso (sin punto y coma, comillas simples y líneas de 100), añade el script "format": "prettier --write ." y ejecútalo hasta que npx prettier --check . diga que todo está bien.',
    validator:
      'installed:prettier && file-matches:package.json::"prettier":\\s*"3\\.10\\.2" && prettier:course && file-matches:package.json::"format":\\s*"prettier --write \\.?" && prettier:clean',
    hints: [
      'npm install -D --save-exact prettier. Después crea .prettierrc en la raíz.',
      '.prettierrc es JSON: { "semi": false, "singleQuote": true, "printWidth": 100 }.',
      'Añade "format": "prettier --write ." a scripts y ejecuta npm run format.',
    ],
    solution: {
      explanation:
        'npm run format reescribe servicios.html, style.css y vite.config.js. Después, --check dice «All matched files use Prettier code style!».',
      actions: [
        { type: 'command', input: 'npm install -D --save-exact prettier' },
        { type: 'write', path: '.prettierrc', content: PRETTIERRC },
        { type: 'write', path: 'package.json', content: PACKAGE_JSON_L47 },
        { type: 'command', input: 'npm run format' },
      ],
    },
  },
  verification: [
    {
      question: '¿Por qué se instala Prettier con --save-exact?',
      options: [
        'Porque una versión nueva puede cambiar el formato y todos deben usar la misma',
        'Porque sin esa opción no se instala',
        'Para que ocupe menos en node_modules',
      ],
      answer: 0,
      explanation:
        'Con "3.10.2" sin ^, npm instala siempre esa versión. Así el formato no cambia por sorpresa entre compañeros.',
      hints: ['Vuelve al paso 2.', 'Mira package.json.', '¿Qué significa el ^?'],
    },
    {
      question: '¿Qué diferencia hay entre prettier --check y prettier --write?',
      options: [
        'Ninguna: los dos arreglan los archivos',
        '--check solo avisa; --write reescribe los archivos',
        '--check es para CSS y --write para JavaScript',
      ],
      answer: 1,
      explanation:
        '--check sirve para comprobar (y falla si algo no tiene el formato); --write deja los archivos formateados.',
      hints: ['Compara los pasos 3 y 5.', 'Uno cambia archivos.', 'El otro termina con [warn].'],
    },
    {
      question: '¿En qué se diferencian ESLint y Prettier?',
      options: [
        'Son lo mismo con distinto nombre',
        'Prettier encuentra errores y ESLint da formato',
        'ESLint busca errores en el código; Prettier se ocupa solo del formato',
      ],
      answer: 2,
      explanation:
        'Se complementan: ESLint avisa de una variable sin usar; Prettier decide comillas, sangrías y saltos de línea.',
      hints: ['Vuelve al paso 1.', '¿Cuál dijo «formatearPrecio»?', '¿Cuál cambió comillas?'],
    },
  ],
  presenter: {
    keyIdea:
      'El formato no se discute: lo decide un archivo de configuración y lo aplica Prettier.',
    liveDemo:
      'Ejecuta --check sin .prettierrc (10 archivos), crea .prettierrc (3 archivos), enseña la visual con los cambios y termina con npm run format.',
    commonMistake:
      'Instalar sin --save-exact, escribir .prettierrc con comillas simples (no es JSON válido) o formatear dist/.',
    minutes: 15,
  },
  unlocks: 48,
}
