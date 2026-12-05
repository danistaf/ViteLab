import type { Lesson } from '../../engine/types'

const COMMIT = 'git commit -m "chore: proyecto inicial con Vite"'

/**
 * Lección 9 · Repositorio local
 *
 * Hechos usados (git 2.38 real, 5 dic 2026):
 * - git init crea la carpeta oculta .git; sin configuración, la rama inicial se llama master y git lo avisa.
 * - git add pasa cambios a la zona de preparación; git commit guarda una foto con un mensaje.
 * - .gitignore de la plantilla de Vite excluye node_modules y dist.
 */
export const lesson09: Lesson = {
  id: 9,
  phase: 4,
  title: 'Repositorio local',
  track: 'core',
  objective:
    'Convertir el proyecto en un repositorio de Git y guardar el primer commit, dejando fuera lo que se regenera (node_modules/ y dist/).',
  steps: [
    {
      text: 'Git guarda el historial de tu proyecto como una serie de fotos llamadas commits. Así puedes ver qué cambió, cuándo y volver atrás. git init convierte la carpeta en un repositorio: crea una carpeta oculta, .git.',
      visual: 'git-areas',
    },
    {
      text: 'Hay tres zonas: la carpeta de trabajo, donde editas; la preparación, donde git add deja lo que quieres guardar; y el repositorio, donde git commit guarda la foto. Ejecuta git init y git status y mira las zonas.',
      visual: 'git-areas',
    },
    {
      text: '.gitignore lista lo que Git no debe guardar. La plantilla ya incluye node_modules y dist: se regeneran con npm install y npm run build, así que guardarlos solo engordaría el repositorio.',
      visual: 'git-areas',
    },
    {
      text: 'Cada commit lleva un mensaje que dice qué cambió: git commit -m "…". En tu ordenador, la primera vez Git te pedirá tu nombre y correo con git config --global. Aquí no hace falta.',
    },
    {
      text: 'Fíjate en el aviso de git init: la rama se llama master. GitHub usa main; la renombrarás en la lección siguiente.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 8 },
  endState: {
    from: 'lesson-start',
    lesson: 9,
    run: [
      { type: 'command', input: 'git init' },
      { type: 'command', input: 'git add .' },
      { type: 'command', input: COMMIT },
    ],
  },
  demo: {
    type: 'terminal',
    commands: ['git init', 'git status', 'git add .', 'git status', COMMIT, 'git log --oneline'],
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Convierte mi-web en un repositorio, prepara todos los archivos y guarda el primer commit con un mensaje que explique qué guardas. Comprueba con git status que no queda nada pendiente.',
    expected: [
      'git init',
      ['git add .', 'git add -A', 'git add --all'],
      're:^git commit -m\\s*("[^"]+"|\'[^\']+\')$',
    ],
    hints: [
      'Son tres comandos: crear el repositorio, preparar los archivos y guardar la foto.',
      'git add . prepara todo lo que no ignora .gitignore. El mensaje va entre comillas tras -m.',
      'git init, después git add . y por último git commit -m "chore: proyecto inicial con Vite".',
    ],
    solution: {
      explanation:
        'git init crea el repositorio, git add . prepara todos los archivos que no están en .gitignore y git commit -m guarda la primera foto. node_modules/ y dist/ quedan fuera.',
      actions: [
        { type: 'command', input: 'git init' },
        { type: 'command', input: 'git add .' },
        { type: 'command', input: COMMIT },
      ],
    },
  },
  verification: [
    {
      question: '¿Por qué node_modules/ no se guarda en el repositorio?',
      options: [
        'Porque Git no admite carpetas grandes',
        'Porque se regenera con npm install a partir de package.json y package-lock.json',
        'Porque contiene la web publicada',
      ],
      answer: 1,
      explanation:
        'Las dependencias se pueden volver a descargar exactas con npm install. Guardarlas solo añadiría miles de archivos al historial.',
      hints: [
        'Vuelve al paso 3.',
        '¿Qué comando crea node_modules/?',
        'package-lock.json fija las versiones.',
      ],
    },
    {
      question:
        'Haces git add . y después cambias style.css antes de hacer git commit. ¿Qué versión de style.css entra en el commit?',
      options: [
        'La que había al hacer git add',
        'La última, con el cambio nuevo',
        'Ninguna: el commit falla',
      ],
      answer: 0,
      explanation:
        'git add copia el archivo tal como está a la preparación. El cambio posterior queda en la carpeta de trabajo hasta que vuelvas a hacer git add.',
      hints: [
        'Piensa en las tres zonas del paso 2.',
        'git add hace una copia en ese momento.',
        'Pruébalo: git add ., edita style.css y mira git status.',
      ],
    },
    {
      question: '¿Qué hace git init?',
      options: [
        'Sube el proyecto a GitHub',
        'Guarda el primer commit',
        'Crea la carpeta oculta .git, donde Git guardará el historial',
      ],
      answer: 2,
      explanation:
        'git init solo prepara el repositorio. Para guardar hace falta git add y git commit, y para subirlo a GitHub, git push (lección 10).',
      hints: [
        'Vuelve al paso 1.',
        'Después de git init, git status dice «No commits yet».',
        'Es una carpeta oculta.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Un repositorio guarda fotos (commits) del proyecto. git add elige qué entra en la foto y git commit la guarda. Lo que se regenera, como node_modules/ y dist/, no se guarda.',
    liveDemo:
      'Ejecuta git status después de cada comando y señala cómo los archivos pasan de una zona a otra en la visual. Enseña el .gitignore de la plantilla.',
    commonMistake:
      'Olvidar git add antes del commit («nothing added to commit»), escribir el mensaje sin comillas o subir node_modules por no tener .gitignore.',
    minutes: 10,
  },
  unlocks: 10,
}
