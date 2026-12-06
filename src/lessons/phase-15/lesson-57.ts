import type { Lesson } from '../../engine/types'

const COMMIT = 'git commit -m "feat: web multipágina con página de contacto"'
const SOLUTION = ['git status', 'git add .', COMMIT, 'git push']

/**
 * Lección 57 · Publicación automática
 *
 * Parte del final de la 56. El repositorio simulado se quedó en la lección 11: desde entonces
 * no se ha hecho ningún commit, así que git status enseña todo el trabajo de las fases 5 a 15.
 *
 * Hechos usados (documentación de GitHub Pages y de Vite «Deploying a Static Site», 6 dic 2026):
 * - El workflow .github/workflows/deploy.yml (lección 14) se ejecuta en cada push a main:
 *   npm ci, npm run build y publica ./dist.
 * - dist/ y node_modules/ no se suben (.gitignore): los genera el workflow.
 */
export const lesson57: Lesson = {
  id: 57,
  phase: 15,
  title: 'Publicación automática',
  track: 'core',
  objective:
    'Publicar el proyecto final con un commit y un push, y entender qué hace GitHub a partir de ahí.',
  steps: [
    {
      text: 'Lo que hay en GitHub es tu último push. Desde la lección 11 no has hecho ningún commit: la web publicada no tiene ni servicios.html ni contacto.html, ni siquiera el workflow de despliegue.',
      visual: 'publish-flow',
    },
    {
      text: 'git status lo enseña: archivos modificados y muchos nuevos (vite.config.js, las páginas, los includes, el workflow…). dist/ y node_modules/ no salen porque .gitignore los deja fuera.',
    },
    {
      text: 'Guarda el trabajo en un commit con un mensaje de Conventional Commits y súbelo con git push. Es una funcionalidad nueva para quien visita la web, así que el tipo es feat.',
      visual: 'publish-flow',
    },
    {
      text: 'Con el push, GitHub Actions ejecuta tu workflow en una máquina limpia: instala las dependencias, hace npm run build y publica dist/. No subes dist/: lo construye GitHub.',
      visual: 'deploy-pipeline',
    },
  ],
  startState: { from: 'lesson-end', lesson: 56, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 57,
    run: SOLUTION.map((input) => ({ type: 'command' as const, input })),
  },
  demo: { type: 'visual', visual: 'publish-flow' },
  challenge: {
    type: 'terminal',
    prompt:
      'Publica el proyecto final: mira qué ha cambiado, prepara todos los archivos, haz un commit con un mensaje de Conventional Commits y súbelo a GitHub.',
    expected: [
      'git status',
      ['git add .', 'git add -A', 'git add --all'],
      're:^git commit -m\\s*["\'](feat|fix|docs|style|refactor|perf|test|build|ci|chore)(\\([\\w-]+\\))?!?: .+["\']$',
      ['git push', 'git push origin main'],
    ],
    hints: [
      'Primero git status; después prepara todo con git add .',
      'El mensaje empieza por el tipo: git commit -m "feat: …".',
      `git status · git add . · ${COMMIT} · git push`,
    ],
    solution: {
      explanation:
        'El commit guarda todo el trabajo y git push lo sube a main. En GitHub, el workflow construye dist/ y la web publicada pasa a tener las tres páginas.',
      actions: SOLUTION.map((input) => ({ type: 'command' as const, input })),
    },
  },
  verification: [
    {
      question: '¿Por qué no subes la carpeta dist/ al repositorio?',
      options: [
        'Porque pesa demasiado para GitHub',
        'Porque el workflow la construye con npm run build en cada push',
        'Porque GitHub Pages no admite carpetas',
      ],
      answer: 1,
      explanation:
        'dist/ se genera a partir del código. Subirla haría que el repositorio tuviera dos versiones de lo mismo.',
      hints: ['Mira .gitignore.', 'Repasa la lección 14.', '¿Quién ejecuta el build?'],
    },
    {
      question: 'Haces un commit pero no haces git push. ¿Qué ve quien visita tu web?',
      options: [
        'La versión nueva',
        'La versión anterior: el commit solo está en tu ordenador',
        'Un error 404',
      ],
      answer: 1,
      explanation:
        'El workflow se ejecuta con los commits que llegan a GitHub. Sin push, GitHub no sabe nada del commit.',
      hints: ['Mira la visual.', 'El commit es local.', 'El push lo sube.'],
    },
    {
      question: '¿Qué hace npm ci en el workflow?',
      options: [
        'Instala exactamente las versiones de package-lock.json',
        'Comprueba el código con un linter',
        'Publica la web',
      ],
      answer: 0,
      explanation:
        'npm ci instala lo que dice package-lock.json, sin actualizar nada. Por eso package-lock.json va en el repositorio.',
      hints: ['ci viene de «clean install».', 'Repasa la lección 14.', 'Usa el archivo lock.'],
    },
  ],
  presenter: {
    keyIdea:
      'Publicar es hacer commit y push a main: GitHub Actions construye dist/ y actualiza la web.',
    liveDemo:
      'Enseña la visual antes del commit (la web publicada está desfasada), haz git add, commit y push en la terminal y vuelve a la visual.',
    commonMistake:
      'Pensar que el commit publica: hasta el push, el cambio solo está en el ordenador.',
    minutes: 15,
  },
  unlocks: 58,
}
