import type { Lesson } from '../../engine/types'
import { REPO_URL } from '../shared/projects'

const FLOW = [
  'git branch -M main',
  `git remote add origin ${REPO_URL}`,
  'git push -u origin main',
  'git switch -c feature/menu',
]

/**
 * Lección 10 · GitHub y flujo básico
 *
 * Hechos usados (git 2.38 real, 5 dic 2026, push a un remoto local):
 * - GitHub propone: git branch -M main, git remote add origin <url>, git push -u origin main.
 * - -u deja la rama siguiendo a origin/main; después basta con git push.
 * - git switch -c crea una rama y se cambia a ella.
 */
export const lesson10: Lesson = {
  id: 10,
  phase: 4,
  title: 'GitHub y flujo básico',
  track: 'core',
  objective:
    'Conectar el repositorio con GitHub, subir la rama main y abrir una rama feature/ para trabajar sin tocar main.',
  steps: [
    {
      text: 'GitHub guarda una copia de tu repositorio en internet: sirve de copia de seguridad, para trabajar en equipo y, en la fase 5, para publicar la web. En github.com se crea un repositorio vacío y se copia su dirección.',
    },
    {
      text: 'GitHub te propone tres comandos: git branch -M main renombra la rama; git remote add origin <url> conecta tu repositorio con el de GitHub; git push -u origin main sube los commits.',
      visual: 'branch-flow',
    },
    {
      text: 'main es la versión buena, la que se publica. Para algo nuevo se abre una rama feature/, por ejemplo feature/menu. Prueba en el modelo: crea la rama, haz commits, fusiona y sube.',
      visual: 'branch-flow',
    },
    {
      text: 'Con -u, Git recuerda que tu main sigue a origin/main y después basta con git push. Una rama nueva todavía no existe en GitHub: su primer push necesita -u.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 9 },
  endState: {
    from: 'lesson-start',
    lesson: 10,
    run: FLOW.map((input) => ({ type: 'command' as const, input })),
  },
  demo: { type: 'terminal', commands: [...FLOW, 'git branch'] },
  challenge: {
    type: 'terminal',
    prompt: `Sube el proyecto a GitHub: renombra la rama a main, añade el remoto origin con la dirección ${REPO_URL} y haz push. Después crea la rama feature/menu para trabajar en el menú.`,
    expected: [
      ['git branch -M main', 'git branch -m main'],
      're:^git remote add origin \\S+$',
      ['git push -u origin main', 'git push --set-upstream origin main'],
      're:^git (switch -c|checkout -b) feature/\\S+$',
    ],
    hints: [
      'Primero main, después el remoto, después push y al final la rama nueva.',
      'git remote add origin seguido de la dirección; el push lleva -u origin main.',
      `git branch -M main · git remote add origin ${REPO_URL} · git push -u origin main · git switch -c feature/menu`,
    ],
    solution: {
      explanation:
        'Se renombra master a main, se conecta el repositorio con GitHub con el nombre origin y se suben los commits dejando main enlazada a origin/main. Por último, git switch -c abre la rama feature/menu.',
      actions: FLOW.map((input) => ({ type: 'command' as const, input })),
    },
  },
  verification: [
    {
      question: '¿Para qué sirve -u en git push -u origin main?',
      options: [
        'Para enlazar tu main con origin/main y que después baste con git push',
        'Para borrar la rama remota',
        'Para subir también node_modules',
      ],
      answer: 0,
      explanation: '-u (o --set-upstream) guarda el enlace entre tu rama y la de GitHub.',
      hints: [
        'Vuelve al paso 4.',
        'La salida dice «set up to track».',
        'Después de -u, git push sin nada más funciona.',
      ],
    },
    {
      question: '¿Por qué trabajar el menú en feature/menu y no en main?',
      options: [
        'Porque main no admite commits',
        'Porque es obligatorio en GitHub',
        'Para que main siga siendo la versión buena mientras el menú no está terminado',
      ],
      answer: 2,
      explanation:
        'Una rama aísla el trabajo a medias. Cuando el menú esté listo se fusiona con main.',
      hints: [
        'Recuerda qué es main.',
        'Prueba el modelo del paso 3.',
        'Una rama no afecta a las demás hasta que se fusiona.',
      ],
    },
    {
      question: 'Acabas de crear feature/menu, haces un commit y escribes git push. ¿Qué pasa?',
      options: [
        'Sube los cambios a main',
        'Git avisa de que la rama no tiene rama remota y propone git push --set-upstream origin feature/menu',
        'No pasa nada: las ramas no se pueden subir',
      ],
      answer: 1,
      explanation:
        'La rama nueva no existe aún en GitHub. El primer push necesita decir adónde va, con -u o --set-upstream.',
      hints: [
        'Vuelve al paso 4.',
        'main se enlazó con -u; feature/menu todavía no.',
        'Pruébalo en la terminal.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'origin es el repositorio de GitHub. main es la versión buena y se sube con git push; el trabajo nuevo va en ramas feature/ que luego se fusionan.',
    liveDemo:
      'Enseña en github.com cómo crear un repositorio vacío y dónde están los comandos que propone. En la app, usa el modelo de ramas: crea feature/menu, haz dos commits, fusiona y sube.',
    commonMistake:
      'Crear el repositorio de GitHub con README (luego el push choca), olvidar -u en el primer push o trabajar directamente en main.',
    minutes: 12,
  },
  unlocks: 11,
}
