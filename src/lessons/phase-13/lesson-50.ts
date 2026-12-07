import { DEPLOY_YML_L50 } from '../../content/qualityFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 50 · Comprobaciones en integración continua
 *
 * Hechos usados (documentación de GitHub Actions, docs.github.com; códigos de salida reales
 * de ESLint 10.16.0 y Prettier 3.10.2 del 7 dic 2026):
 * - Los pasos de un job se ejecutan en orden; si uno termina con un código distinto de 0, el job
 *   falla y los pasos siguientes no se ejecutan (salvo que lleven if: always()).
 * - npm run lint termina con código 1 si ESLint encuentra errores; npx prettier --check . con
 *   código 1 si algún archivo no tiene el formato. Sin errores, con 0.
 * - Los hooks de Git se pueden saltar (git commit --no-verify) y no existen en un ordenador
 *   donde no se ha hecho npm install. GitHub Actions se ejecuta en cada push, siempre.
 * - La ejecución en GitHub se simula con el motor del curso: no hay capturas de una ejecución
 *   real en GitHub.
 */
export const lesson50: Lesson = {
  id: 50,
  phase: 13,
  title: 'Comprobaciones en integración continua',
  track: 'advanced',
  objective:
    'Repetir ESLint y Prettier en GitHub Actions antes del build, para que nada sin revisar llegue a la web publicada.',
  steps: [
    {
      text: 'Los hooks tienen dos agujeros: git commit --no-verify se los salta, y un compañero que no ha hecho npm install ni siquiera los tiene. Hace falta una comprobación que no dependa de nadie.',
    },
    {
      text: 'La integración continua (CI) es justo eso: en cada push, GitHub Actions descarga el código en un ordenador limpio y ejecuta los pasos del workflow. Tu deploy.yml ya instala (npm ci), construye y publica.',
      visual: 'ci-checks',
    },
    {
      text: 'Añade dos pasos entre «Install dependencies» y «Build»: uno con run: npm run lint y otro con run: npx prettier --check .. Van antes del build a propósito: si fallan, no se construye ni se publica nada.',
    },
    {
      text: 'Cada paso termina con un código: 0 si todo va bien y otro número si falla (ESLint y Prettier --check dan 1). Con un paso fallido, el job se para, los siguientes no se ejecutan y la web publicada sigue siendo la anterior.',
      visual: 'ci-checks',
    },
    {
      text: 'Guarda el cambio en un commit y haz git push. La visual simula lo que haría GitHub Actions con el último commit que has subido. Prueba a meter un error con --no-verify: el hook no lo ve, pero CI sí.',
      visual: 'ci-checks',
    },
  ],
  startState: { from: 'lesson-end', lesson: 49, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 50,
    run: [
      { type: 'write', path: '.github/workflows/deploy.yml', content: DEPLOY_YML_L50 },
      { type: 'command', input: 'git add .' },
      { type: 'command', input: 'git commit -m "ci: ESLint y Prettier antes del build"' },
      { type: 'command', input: 'git push' },
    ],
  },
  demo: { type: 'visual', visual: 'ci-checks' },
  challenge: {
    type: 'edit-file',
    file: '.github/workflows/deploy.yml',
    prompt:
      'Añade al workflow un paso que ejecute npm run lint y otro que ejecute npx prettier --check ., los dos antes del paso Build. Guarda el cambio en un commit y súbelo con git push.',
    validator: 'ci-checks:pushed',
    hints: [
      'Los pasos nuevos van debajo de «Install dependencies» y encima de «- name: Build».',
      'Cada paso son dos líneas: - name: Lint y, debajo, run: npm run lint (con la misma sangría que los demás).',
      'Después: git add ., git commit -m "ci: comprobaciones" y git push.',
    ],
    solution: {
      explanation:
        'En la visual, la ejecución simulada del último commit subido pasa por Lint y Check formatting antes de Build, y termina publicando.',
      actions: [
        { type: 'write', path: '.github/workflows/deploy.yml', content: DEPLOY_YML_L50 },
        { type: 'command', input: 'git add .' },
        { type: 'command', input: 'git commit -m "ci: ESLint y Prettier antes del build"' },
        { type: 'command', input: 'git push' },
      ],
    },
  },
  verification: [
    {
      question: '¿Por qué se ponen los pasos de ESLint y Prettier antes de Build?',
      options: [
        'Porque Build borra los errores',
        'Porque si fallan, el job se para y no se construye ni se publica nada',
        'Porque GitHub obliga a ponerlos al principio',
      ],
      answer: 1,
      explanation:
        'Los pasos van en orden y un fallo para el job: la web publicada sigue siendo la del último push correcto.',
      hints: ['Vuelve al paso 4.', '¿Qué pasa con los pasos siguientes?', 'Mira la visual.'],
    },
    {
      question:
        'Un compañero hace commit con --no-verify y un error de ESLint, y hace push. ¿Qué pasa?',
      options: [
        'Nada: el error llega a la web',
        'GitHub rechaza el push',
        'El paso Lint de GitHub Actions falla y no se publica',
      ],
      answer: 2,
      explanation:
        'El push llega a GitHub, pero el workflow se para en Lint. Se ve en la pestaña Actions y la web no cambia.',
      hints: ['El hook no se ejecutó.', '¿Quién revisa después?', 'Paso 1.'],
    },
    {
      question: '¿Cómo sabe GitHub Actions que un paso ha fallado?',
      options: [
        'Por el código con el que termina el comando: distinto de 0 es un fallo',
        'Porque el comando escribe en rojo',
        'Porque lee la palabra error',
      ],
      answer: 0,
      explanation:
        'npm run lint con errores termina con 1; sin errores, con 0. Es lo que mira Actions.',
      hints: ['Vuelve al paso 4.', 'Todo comando termina con un número.', 'El 0 es éxito.'],
    },
  ],
  presenter: {
    keyIdea:
      'Los hooks ayudan a cada persona; CI protege el proyecto entero, porque no se puede saltar.',
    liveDemo:
      'Añade los dos pasos, haz commit y push y enseña la ejecución simulada. Después mete un error con --no-verify, súbelo y enseña cómo se para en Lint sin publicar.',
    commonMistake:
      'Poner los pasos después de Build o de Deploy, sangrar mal el YAML o confiar solo en los hooks.',
    minutes: 15,
  },
  unlocks: 51,
}
