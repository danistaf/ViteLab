import { PACKAGE_JSON_L49 } from '../../content/qualityFiles'
import type { Lesson } from '../../engine/types'

export const PRE_COMMIT_LINT_STAGED = 'npx lint-staged\n'

/**
 * Lección 49 · lint-staged
 *
 * Hechos usados (ejecuciones reales con lint-staged 17.7.0 sobre el final de la lección 48,
 * 7 dic 2026; README de lint-staged):
 * - npm install -D lint-staged: «added 3 packages» con un aviso EBADENGINE: lint-staged 17 pide
 *   Node 22.22.1 o más y el ordenador de las capturas tenía 22.14.0 (el de la terminal). Aun así
 *   funciona.
 * - Con "lint-staged": { "*.js": "eslint", "*.{js,css,html,json}": "prettier --check" } y el hook
 *   «npx lint-staged», solo se revisan los archivos preparados con git add.
 * - Si una tarea falla: «✖ Failed to run tasks for staged files!», vuelve al estado original,
 *   enseña la salida de la tarea y Husky para el commit.
 * - Sin archivos que coincidan: «→ lint-staged could not find any staged files matching
 *   configured tasks.» y el commit sigue.
 */
export const lesson49: Lesson = {
  id: 49,
  phase: 13,
  title: 'lint-staged',
  track: 'advanced',
  objective:
    'Revisar en cada commit solo los archivos que entran en él, con ESLint y Prettier, para que el hook sea rápido.',
  steps: [
    {
      text: 'El hook de la lección 48 pasa ESLint por todo el proyecto en cada commit. Con pocos archivos no se nota; con cientos, sí. Además, te para por errores de archivos que ni siquiera has tocado.',
    },
    {
      text: 'lint-staged ejecuta las comprobaciones solo sobre los archivos preparados (los de git add). Se instala con npm install -D lint-staged. En la terminal verás un aviso EBADENGINE: esta versión pide Node 22.22.1 o más. Funciona, pero conviene actualizar Node.',
    },
    {
      text: 'Las tareas van en package.json, en una clave "lint-staged": cada patrón dice qué ejecutar con los archivos que coinciden. "*.js": "eslint" y "*.{js,css,html,json}": "prettier --check". lint-staged añade los nombres de los archivos al final de cada orden.',
      visual: 'staged-tasks',
    },
    {
      text: 'Cambia .husky/pre-commit por npx lint-staged. En el commit verás qué patrones coinciden, qué tareas se ejecutan y si pasan (✔) o fallan (✖). Si algo falla, lint-staged deja todo como estaba, enseña el error y el commit no se hace.',
      visual: 'staged-tasks',
    },
    {
      text: 'Si ningún archivo preparado coincide con un patrón (por ejemplo, un .yml), lint-staged lo dice y el commit sigue. Prettier también puede arreglar en vez de comprobar: con "prettier --write", lint-staged añade al commit los archivos ya formateados.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 48, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 49,
    run: [
      { type: 'command', input: 'npm install -D lint-staged' },
      { type: 'write', path: 'package.json', content: PACKAGE_JSON_L49 },
      { type: 'write', path: '.husky/pre-commit', content: PRE_COMMIT_LINT_STAGED },
      { type: 'command', input: 'git add .' },
      { type: 'command', input: 'git commit -m "chore: lint-staged"' },
    ],
  },
  demo: { type: 'visual', visual: 'staged-tasks' },
  challenge: {
    type: 'edit-file',
    file: 'package.json',
    prompt:
      'Instala lint-staged y añade a package.json la clave "lint-staged" para que los .js pasen por ESLint y los .js, .css, .html y .json por prettier --check. Cambia el hook por npx lint-staged y guarda el trabajo en un commit.',
    validator:
      'installed:lint-staged && lint-staged:*.js=eslint && lint-staged:*.css=prettier --check && file-matches:.husky/pre-commit::^npx lint-staged\\s*$ && git-clean',
    hints: [
      'npm install -D lint-staged. El aviso EBADENGINE no impide la instalación.',
      'Al final de package.json, tras "browserslist": "lint-staged": { "*.js": "eslint", "*.{js,css,html,json}": "prettier --check" }. Ojo con la coma antes.',
      'En .husky/pre-commit escribe npx lint-staged. Después git add . y git commit -m "chore: lint-staged".',
    ],
    solution: {
      explanation:
        'En el commit, lint-staged encuentra package.json entre los preparados (.husky/pre-commit no coincide con ningún patrón) y le pasa prettier --check; está bien y el commit se hace.',
      actions: [
        { type: 'command', input: 'npm install -D lint-staged' },
        { type: 'write', path: 'package.json', content: PACKAGE_JSON_L49 },
        { type: 'write', path: '.husky/pre-commit', content: PRE_COMMIT_LINT_STAGED },
        { type: 'command', input: 'git add .' },
        { type: 'command', input: 'git commit -m "chore: lint-staged"' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué archivos revisa lint-staged en un commit?',
      options: [
        'Todos los del proyecto',
        'Los que han cambiado desde el último push',
        'Solo los preparados con git add que coinciden con algún patrón',
      ],
      answer: 2,
      explanation:
        'Por eso es rápido: un commit que toca style.css solo pasa Prettier por style.css.',
      hints: ['Vuelve al paso 2.', '«staged» = preparado.', 'Mira la visual.'],
    },
    {
      question: 'Preparas solo .github/workflows/deploy.yml. ¿Qué hace lint-staged?',
      options: [
        'Dice que no hay archivos que coincidan con las tareas y deja seguir el commit',
        'Pasa ESLint por deploy.yml',
        'Para el commit',
      ],
      answer: 0,
      explanation:
        'Ningún patrón incluye .yml: «could not find any staged files matching configured tasks».',
      hints: ['Mira los patrones.', '¿Hay alguno con yml?', 'Vuelve al paso 5.'],
    },
    {
      question: '¿Qué significa el aviso EBADENGINE al instalar lint-staged?',
      options: [
        'Que la instalación ha fallado',
        'Que el paquete pide una versión de Node más nueva que la tuya; se instala igual',
        'Que hay que usar yarn',
      ],
      answer: 1,
      explanation:
        'Es un aviso, no un error: «added 3 packages» aparece después. Pero conviene actualizar Node a la versión que pide.',
      hints: ['Lee la última línea de npm.', '«required: node >=22.22.1».', 'warn no es error.'],
    },
  ],
  presenter: {
    keyIdea:
      'Revisa solo lo que entra en el commit: rápido y sin culpar a archivos que no tocaste.',
    liveDemo:
      'Instala (comenta el aviso de Node), añade la configuración, cambia el hook y haz un commit. Después estropea el formato de style.css, prepáralo y enseña cómo lint-staged lo para.',
    commonMistake:
      'Olvidar la coma al añadir la clave a package.json, escribir la ruta en el patrón (src/*.js no coincide con src/js/main.js) o creer que revisa archivos sin git add.',
    minutes: 15,
  },
  unlocks: 50,
}
