import type { Lesson } from '../../engine/types'

export const PRE_COMMIT_LINT = 'npm run lint\n'

/**
 * Lección 48 · Husky y hooks de Git
 *
 * Hechos usados (ejecuciones reales con Husky 9.1.7 y Git 2.38 sobre el final de la
 * lección 47, 7 dic 2026; documentación de typicode.github.io/husky):
 * - npm install -D husky: «added 1 package».
 * - npx husky init no escribe nada. Crea .husky/pre-commit con «npm test», añade
 *   "prepare": "husky" a los scripts y pone core.hooksPath = .husky/_ (carpeta con un
 *   .gitignore que contiene *, así que no se sube).
 * - El proyecto no tiene script test: el commit falla con «npm error Missing script: "test"» y
 *   «husky - pre-commit script failed (code 1)». El commit no se hace y los archivos siguen
 *   preparados.
 * - Con «npm run lint» en el hook: si ESLint no encuentra nada, el commit se hace; si encuentra
 *   un error, lo enseña y el commit no se hace. git commit --no-verify se salta el hook.
 */
export const lesson48: Lesson = {
  id: 48,
  phase: 13,
  title: 'Husky y hooks de Git',
  track: 'advanced',
  objective:
    'Hacer que Git pase ESLint antes de cada commit, para que un error no llegue nunca al repositorio.',
  steps: [
    {
      text: 'ESLint y Prettier solo sirven si alguien los ejecuta. Git puede hacerlo por ti: un hook es un programa que Git lanza en un momento concreto. El hook pre-commit se ejecuta antes de cada commit, y si falla, no hay commit.',
      visual: 'hook-flow',
    },
    {
      text: 'Los hooks viven en .git/hooks, que no se sube al repositorio. Husky los guarda en una carpeta normal, .husky/, para que todo el equipo tenga los mismos. Se instala con npm install -D husky.',
    },
    {
      text: 'npx husky init no escribe nada en la terminal, pero hace tres cosas: crea .husky/pre-commit con «npm test», añade "prepare": "husky" a package.json (así se activa en cada npm install) y le dice a Git que busque los hooks en .husky/_.',
    },
    {
      text: 'Prueba a hacer commit: falla. Este proyecto no tiene script test, así que npm da «Missing script: "test"» y Husky para el commit con «husky - pre-commit script failed (code 1)». Tus archivos siguen preparados.',
      visual: 'hook-flow',
    },
    {
      text: 'Cambia el contenido de .husky/pre-commit por npm run lint y vuelve a hacer commit: ESLint pasa y el commit se hace. Si dejas una variable sin usar, ESLint la enseña y el commit se para.',
      visual: 'hook-flow',
    },
    {
      text: 'git commit --no-verify se salta el hook. Es una salida de emergencia, no una costumbre: lo que se cuela así lo pararán las comprobaciones de la lección 50.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 47, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 48,
    run: [
      { type: 'command', input: 'npm install -D husky' },
      { type: 'command', input: 'npx husky init' },
      { type: 'write', path: '.husky/pre-commit', content: PRE_COMMIT_LINT },
      { type: 'command', input: 'git add .' },
      { type: 'command', input: 'git commit -m "chore: ESLint, Prettier y Husky"' },
    ],
  },
  demo: { type: 'visual', visual: 'hook-flow' },
  challenge: {
    type: 'edit-file',
    file: '.husky/pre-commit',
    prompt:
      'Instala Husky, ejecuta npx husky init y haz que el hook pre-commit ejecute npm run lint. Después guarda todo el trabajo en un commit (git add . y git commit -m "…") con el hook funcionando.',
    validator:
      'installed:husky && husky && file-matches:.husky/pre-commit::^npm run lint\\s*$ && git-clean',
    hints: [
      'npm install -D husky y después npx husky init.',
      'Abre .husky/pre-commit y cambia npm test por npm run lint.',
      'git add . y git commit -m "chore: Husky". Si el commit falla, lee lo que dice ESLint.',
    ],
    solution: {
      explanation:
        'Antes del commit aparece la cabecera de npm run lint; ESLint no encuentra nada y el commit se hace.',
      actions: [
        { type: 'command', input: 'npm install -D husky' },
        { type: 'command', input: 'npx husky init' },
        { type: 'write', path: '.husky/pre-commit', content: PRE_COMMIT_LINT },
        { type: 'command', input: 'git add .' },
        { type: 'command', input: 'git commit -m "chore: ESLint, Prettier y Husky"' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué pasa si el hook pre-commit termina con un error?',
      options: [
        'El commit se hace igual, con un aviso',
        'El commit no se hace y los archivos siguen preparados',
        'Git borra los cambios',
      ],
      answer: 1,
      explanation:
        'Husky escribe «husky - pre-commit script failed» y Git no crea el commit. Arreglas el problema y repites.',
      hints: ['Vuelve al paso 4.', 'Mira git status después.', '¿Aparece el commit en git log?'],
    },
    {
      question: '¿Para qué añade husky init el script "prepare": "husky"?',
      options: [
        'Para ejecutar los tests antes de cada build',
        'Para borrar .husky/ al desinstalar',
        'Para que npm install active los hooks en el ordenador de cada compañero',
      ],
      answer: 2,
      explanation:
        'npm ejecuta prepare al instalar: así quien clona el proyecto tiene los hooks sin hacer nada más.',
      hints: ['Vuelve al paso 3.', '¿Cuándo se ejecuta prepare?', 'Piensa en un compañero nuevo.'],
    },
    {
      question: '¿Por qué falla el primer commit después de husky init?',
      options: [
        'Porque el hook ejecuta npm test y el proyecto no tiene script test',
        'Porque Husky necesita internet',
        'Porque falta hacer git init otra vez',
      ],
      answer: 0,
      explanation:
        'husky init pone npm test por defecto. Este proyecto no tiene pruebas, así que npm da «Missing script: "test"».',
      hints: ['Lee el error de npm.', '¿Qué hay en .husky/pre-commit?', 'Mira los scripts.'],
    },
  ],
  presenter: {
    keyIdea:
      'Un hook pre-commit convierte una buena costumbre (pasar el linter) en algo automático.',
    liveDemo:
      'Instala, husky init, commit fallido por npm test; cambia el hook a npm run lint y repite. Después añade una variable sin usar y enseña cómo se para el commit.',
    commonMistake:
      'Esperar que husky init diga algo (no escribe nada), dejar npm test sin tener pruebas o acostumbrarse a --no-verify.',
    minutes: 15,
  },
  unlocks: 49,
}
