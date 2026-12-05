import type { Lesson } from '../../engine/types'
import { DEPLOY_WORKFLOW } from '../shared/projects'

const STEPS = [
  'Checkout: descargar el repositorio',
  'Set up Node: instalar Node.js',
  'Install dependencies: npm ci',
  'Build: npm run build',
  'Setup Pages: preparar GitHub Pages',
  'Upload artifact: subir ./dist',
  'Deploy to GitHub Pages: publicar',
]

/**
 * Lección 14 · Despliegue automático con GitHub Actions (demo estrella: flujo completo)
 *
 * Hechos usados (vite.dev/guide/static-deploy, 5 dic 2026):
 * - En Settings → Pages → Source se elige «GitHub Actions».
 * - El workflow de ejemplo se guarda en .github/workflows/deploy.yml y se ejecuta con cada push a main.
 * - Pasos: checkout, setup-node, npm ci, npm run build, configure-pages, upload-pages-artifact (./dist), deploy-pages.
 */
export const lesson14: Lesson = {
  id: 14,
  phase: 5,
  title: 'Despliegue automático con GitHub Actions',
  track: 'core',
  objective:
    'Automatizar la publicación: con un workflow de GitHub Actions, cada push a main construye y publica la web en GitHub Pages.',
  steps: [
    {
      text: 'Con el despliegue manual repites build y subida en cada cambio. GitHub Actions lo automatiza: con cada git push a main, una máquina de GitHub construye tu web y la publica.',
      visual: 'deploy-pipeline',
    },
    {
      text: 'Pulsa «Hacer push» y sigue el flujo completo, de tu repositorio a la web publicada. Fíjate en que dist/ no se sube: se genera allí, con tu vite.config.js y su base.',
      visual: 'deploy-pipeline',
    },
    {
      text: 'El flujo se describe en un archivo YAML: .github/workflows/deploy.yml. La documentación de Vite trae uno listo. Cada paso (step) usa una acción ya hecha (uses) o ejecuta un comando (run).',
    },
    {
      text: 'Para activarlo, en GitHub: Settings → Pages → Source: GitHub Actions. Después, cada push publica. Ordena los pasos en el reto: al terminarlo, el archivo aparecerá en tu proyecto.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 13 },
  endState: {
    from: 'lesson-start',
    lesson: 14,
    patch: { add: { '.github/workflows/deploy.yml': { kind: 'text', content: DEPLOY_WORKFLOW } } },
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Despliegue manual',
      content:
        '1. Cambias el código\n2. npm run build\n3. npm run preview\n4. Subes el contenido de dist/ a mano\n(en cada cambio)',
    },
    right: {
      label: 'GitHub Actions',
      content:
        '1. Cambias el código\n2. git commit y git push\n3. GitHub construye y publica solo\n(en cada push a main)',
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'arrange',
    prompt: 'Ordena los pasos del workflow que publica tu web en GitHub Pages.',
    items: [STEPS[3]!, STEPS[0]!, STEPS[5]!, STEPS[2]!, STEPS[6]!, STEPS[1]!, STEPS[4]!],
    correctOrder: STEPS,
    hints: [
      'La máquina de GitHub empieza vacía: primero necesita tu código y después Node.',
      'No se puede construir sin dependencias, ni subir dist/ antes de construirlo.',
      'Checkout, Node, npm ci, build, Setup Pages, Upload artifact y Deploy.',
    ],
    solution: {
      explanation:
        'La máquina descarga el repositorio, instala Node y las dependencias, construye dist/, prepara Pages, sube dist/ como artefacto y lo publica. El archivo se guarda en .github/workflows/deploy.yml.',
      actions: [{ type: 'write', path: '.github/workflows/deploy.yml', content: DEPLOY_WORKFLOW }],
    },
  },
  verification: [
    {
      question:
        'Si ya hiciste npm install y npm run build en tu ordenador, ¿por qué el workflow vuelve a hacerlo?',
      options: [
        'Por seguridad: GitHub no se fía de tu equipo',
        'Porque node_modules/ y dist/ no están en el repositorio (.gitignore): la máquina de GitHub tiene que generarlos',
        'No hace falta: es un paso opcional',
      ],
      answer: 1,
      explanation:
        'Al repositorio solo sube el código. Las dependencias y el build se generan en la máquina de GitHub en cada despliegue.',
      hints: ['Recuerda la lección 9.', '¿Qué hay en .gitignore?', 'La máquina empieza vacía.'],
    },
    {
      question: '¿Qué carpeta sube el paso Upload artifact?',
      options: ['./src', './node_modules', './dist'],
      answer: 2,
      explanation: 'Se publica el resultado del build, igual que en el despliegue manual.',
      hints: [
        'Igual que en la lección 12.',
        'Es lo que genera el paso Build.',
        'Lee el archivo deploy.yml de tu proyecto.',
      ],
    },
    {
      question: '¿Cuándo se ejecuta este workflow?',
      options: [
        'Con cada push a la rama main (y a mano desde la pestaña Actions)',
        'Cada vez que guardas un archivo',
        'Una vez al día',
      ],
      answer: 0,
      explanation:
        'Lo dicen las líneas on: push: branches: [main] y workflow_dispatch. Las ramas feature/ no publican hasta fusionarse en main.',
      hints: [
        'Mira la sección on: del archivo.',
        'branches: [main]',
        'workflow_dispatch es el botón manual.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Con GitHub Actions, publicar es hacer push a main: GitHub instala, construye y sube dist/ a Pages. Hay que elegir «GitHub Actions» como fuente en Settings → Pages.',
    liveDemo:
      'Lanza la animación del flujo completo. Abre el deploy.yml que aparece al terminar el reto y señala on:, npm ci, npm run build y path: ./dist. Si tienes un repositorio real, enseña la pestaña Actions.',
    commonMistake:
      'No cambiar Source a «GitHub Actions», guardar el archivo fuera de .github/workflows/ u olvidar la base de la lección 13.',
    minutes: 12,
  },
  unlocks: 15,
}
