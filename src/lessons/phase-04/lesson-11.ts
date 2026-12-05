import type { Lesson } from '../../engine/types'
import { courseIndexHtml, LOGO_PATH } from '../shared/projects'

const COMMIT = 'git commit -m "feat: añade el menú de navegación"'
const MENU_INDEX = courseIndexHtml({
  script: '/src/js/main.js',
  logo: `/${LOGO_PATH}`,
  footer: true,
  nav: true,
})
const SOLUTION = [
  'git add .',
  COMMIT,
  'git switch main',
  'git merge feature/menu',
  'git push',
  'git log --oneline',
]

/**
 * Lección 11 · Historial y convenciones
 *
 * Hechos usados:
 * - Conventional Commits: tipo, ámbito opcional y descripción (feat, fix, docs, style, refactor, chore…).
 * - style se refiere al formato del código, no a los estilos CSS.
 * - git log --oneline muestra un commit por línea.
 *
 * Empieza en feature/menu con el menú ya escrito en index.html, sin guardar.
 */
export const lesson11: Lesson = {
  id: 11,
  phase: 4,
  title: 'Historial y convenciones',
  track: 'core',
  objective:
    'Escribir mensajes de commit con Conventional Commits, fusionar la rama del menú en main y leer el historial.',
  steps: [
    {
      text: 'Un buen historial se lee como un diario del proyecto. Conventional Commits propone empezar cada mensaje por un tipo: feat: añade…, fix: corrige… Así se ve de un vistazo qué cambió.',
      visual: 'commit-classifier',
    },
    {
      text: 'Clasifica los cambios del ejercicio. Cuidado con style: significa formato del código (espacios, sangría), no cambios de CSS. Cambiar un color que se ve en la web es feat o fix.',
      visual: 'commit-classifier',
    },
    {
      text: 'Formato: tipo, dos puntos, espacio y una descripción breve en presente. Puede llevar ámbito entre paréntesis: feat(menu): añade el enlace de contacto.',
    },
    {
      text: 'Estás en feature/menu y el menú ya está en index.html, sin guardar. Mira las zonas: guárdalo, vuelve a main, fusiona la rama, súbelo y lee el historial con git log --oneline.',
      visual: 'git-areas',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 10,
    patch: { add: { 'index.html': { kind: 'text', content: MENU_INDEX } } },
  },
  endState: {
    from: 'lesson-start',
    lesson: 11,
    run: SOLUTION.map((input) => ({ type: 'command' as const, input })),
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Historial sin convención',
      content: 'a1b2c3d cambios\n9f8e7d6 arreglos\n5c4b3a2 más cosas\n1a2b3c4 subo',
    },
    right: {
      label: 'Conventional Commits',
      content:
        'a1b2c3d feat: añade el menú de navegación\n9f8e7d6 fix: corrige la ruta del logo\n5c4b3a2 style: corrige la sangría de main.js\n1a2b3c4 chore: proyecto inicial con Vite',
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Guarda el menú con un commit que siga Conventional Commits, vuelve a main, fusiona feature/menu, sube main a GitHub y lee el historial con git log --oneline.',
    expected: [
      ['git add .', 'git add -A', 'git add --all', 'git add index.html'],
      're:^git commit -m\\s*["\'](feat|fix|docs|style|refactor|perf|test|build|ci|chore)(\\([\\w-]+\\))?!?: .+["\']$',
      ['git switch main', 'git checkout main'],
      'git merge feature/menu',
      'git push',
      ['git log --oneline', 'git log'],
    ],
    hints: [
      'Añadir un menú es algo nuevo para quien visita la web: ¿qué tipo es?',
      'El mensaje: git commit -m "feat: …". Para fusionar, primero cámbiate a main y después git merge feature/menu.',
      `git add . · ${COMMIT} · git switch main · git merge feature/menu · git push · git log --oneline`,
    ],
    solution: {
      explanation:
        'El menú es una funcionalidad nueva, así que el tipo es feat. Desde main, git merge feature/menu trae el commit (fusión rápida) y git push lo sube. git log --oneline muestra la historia de más reciente a más antiguo.',
      actions: SOLUTION.map((input) => ({ type: 'command' as const, input })),
    },
  },
  verification: [
    {
      question:
        'El enlace «Contacto» del menú no lleva a ningún sitio y lo arreglas. ¿Qué mensaje usas?',
      options: ['feat: menú', 'style: contacto', 'fix: corrige el enlace de contacto del menú'],
      answer: 2,
      explanation:
        'Corregir algo que no funcionaba es un fix, y la descripción dice qué se corrigió.',
      hints: [
        '¿Es algo nuevo o un error que arreglas?',
        'style es solo formato del código.',
        'Busca el tipo de las correcciones.',
      ],
    },
    {
      question:
        'Cambias el color de fondo de la cabecera porque el cliente lo pidió. ¿Qué tipo es?',
      options: [
        'feat, porque cambia lo que ve quien usa la web',
        'style, porque es CSS',
        'chore, porque es mantenimiento',
      ],
      answer: 0,
      explanation:
        'En Conventional Commits, style significa formato del código sin cambiar lo que hace. Un cambio visible para quien usa la web es feat (o fix si corrige un error).',
      hints: ['Vuelve al paso 2.', 'style no significa «CSS».', '¿Lo nota quien visita la web?'],
    },
    {
      question: '¿Qué muestra git log --oneline?',
      options: [
        'Los archivos modificados sin guardar',
        'Un commit por línea, con su identificador corto y su mensaje, del más reciente al más antiguo',
        'Las ramas de GitHub',
      ],
      answer: 1,
      explanation:
        'Es la forma rápida de leer el historial. Por eso importa que los mensajes sean claros.',
      hints: [
        'Lo ejecutaste al final del reto.',
        'oneline: una línea.',
        'git status es el que muestra cambios sin guardar.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Un mensaje de commit es documentación: tipo + descripción breve. Las ramas se fusionan en main cuando el trabajo está listo.',
    liveDemo:
      'Lee en voz alta el historial «sin convención» de la demo y luego el convencional. Haz el clasificador con la clase y discute el caso de style.',
    commonMistake:
      'Usar style: para cambios de CSS visibles, mensajes como «cambios» o «arreglos», o fusionar estando en la rama equivocada.',
    minutes: 10,
  },
  unlocks: 12,
}
