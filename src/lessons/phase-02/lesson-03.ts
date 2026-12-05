import type { Lesson } from '../../engine/types'
import { installArtifacts, PROJECT_NAME, vanillaTemplate } from '../shared/projects'

/**
 * Lección 3 · Crear el proyecto
 * Aquí nace el proyecto del curso: mi-web, con la plantilla vanilla real de create-vite 9.4.0.
 *
 * Hechos usados (ejecución real del 5 dic 2026):
 * - npm create vite@latest <nombre> -- --template vanilla genera la plantilla sin preguntas.
 * - Sin --template, create-vite pregunta nombre, framework y variante.
 * - index.html está en la raíz del proyecto, no en public/.
 * - npm install crea node_modules/ y package-lock.json.
 */
export const lesson03: Lesson = {
  id: 3,
  phase: 2,
  title: 'Crear el proyecto',
  track: 'core',
  objective:
    'Crear el proyecto del curso, mi-web, con npm create vite@latest y la plantilla vanilla, e instalar sus dependencias.',
  steps: [
    {
      text: 'npm create vite@latest descarga la última versión de create-vite y genera un proyecto a partir de una plantilla. Usaremos vanilla: HTML, CSS y JavaScript sin framework. Así aparece la plantilla real:',
      visual: 'scaffold-tree',
    },
    {
      text: 'Pulsa cada archivo para saber para qué sirve. Fíjate en index.html: está en la raíz, no en public/. Para Vite es la puerta de entrada.',
      visual: 'scaffold-tree',
    },
    {
      text: 'El comando lleva el nombre de la carpeta: mi-web. Lo que va después de «--» se pasa a create-vite: --template vanilla elige la plantilla sin preguntas. Sin esa opción, te pregunta nombre, framework y variante.',
    },
    {
      text: 'Después, cd mi-web para entrar en la carpeta y npm install para descargar Vite. Aparecen node_modules/ y package-lock.json. Hazlo en la terminal y mira cómo crece el árbol del panel Proyecto.',
    },
  ],
  startState: { from: 'empty' },
  endState: {
    from: 'empty',
    patch: { add: { ...vanillaTemplate(PROJECT_NAME), ...installArtifacts(PROJECT_NAME) } },
  },
  demo: {
    type: 'terminal',
    commands: ['npm create vite@latest mi-web -- --template vanilla', 'cd mi-web', 'npm install'],
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Crea el proyecto mi-web con la plantilla vanilla, entra en su carpeta e instala las dependencias.',
    expected: [
      [
        'npm create vite@latest mi-web -- --template vanilla',
        'npm create vite@latest mi-web',
        'npm create vite@latest mi-web --template vanilla',
      ],
      'cd mi-web',
      ['npm install', 'npm i'],
    ],
    hints: [
      'Son tres pasos: crear, entrar en la carpeta e instalar.',
      'Para crear: npm create vite@latest seguido del nombre mi-web y, tras «--», la opción --template vanilla.',
      'npm create vite@latest mi-web -- --template vanilla, después cd mi-web y por último npm install.',
    ],
    solution: {
      explanation:
        'create-vite genera la plantilla en la carpeta mi-web. La terminal sigue fuera, así que cd mi-web entra en ella. npm install lee package.json y descarga Vite en node_modules/.',
      actions: [
        { type: 'command', input: 'npm create vite@latest mi-web -- --template vanilla' },
        { type: 'command', input: 'cd mi-web' },
        { type: 'command', input: 'npm install' },
      ],
    },
  },
  verification: [
    {
      question: '¿Dónde deja la plantilla de Vite el archivo index.html?',
      options: ['En public/', 'En la raíz del proyecto', 'En src/'],
      answer: 1,
      explanation:
        'Vite usa el index.html de la raíz como punto de entrada. public/ es para archivos que se copian sin procesar.',
      hints: [
        'Mira el árbol del paso 2.',
        'Es el archivo por el que Vite empieza.',
        'No está dentro de ninguna carpeta.',
      ],
    },
    {
      question:
        'Justo después de crear el proyecto escribes npm run dev, sin hacer nada más. ¿Qué pasa?',
      options: [
        'No funciona: antes hay que entrar en la carpeta (cd mi-web) e instalar (npm install)',
        'El servidor arranca normalmente',
        'npm instala Vite solo y arranca',
      ],
      answer: 0,
      explanation:
        'La terminal sigue fuera del proyecto y Vite aún no está descargado. Por eso create-vite te recuerda: cd, npm install y npm run dev.',
      hints: [
        'Lee el final de la salida de create-vite.',
        '¿En qué carpeta está la terminal justo después de crear?',
        '¿Dónde está Vite antes de npm install?',
      ],
    },
    {
      question: '¿Qué aparece en el proyecto tras npm install?',
      options: [
        'dist/, con la web lista para publicar',
        'Una carpeta src/ nueva',
        'node_modules/ y package-lock.json',
      ],
      answer: 2,
      explanation:
        'npm install descarga las dependencias en node_modules/ y anota sus versiones exactas en package-lock.json. dist/ llega con el build.',
      hints: [
        'Fíjate en lo que se marcó como nuevo en el árbol.',
        'dist/ lo crea otro comando, en la fase 3.',
        'Una carpeta con dependencias y un archivo con sus versiones.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Un comando crea el proyecto a partir de una plantilla; index.html vive en la raíz y npm install trae las dependencias.',
    liveDemo:
      'Ejecuta el comando sin --template para enseñar las preguntas y luego con --template vanilla. Recorre el árbol: index.html, src/, public/ y package.json con sus scripts.',
    commonMistake:
      'Olvidar «--» antes de --template (npm se queda la opción y create-vite pregunta) u olvidar cd mi-web antes de npm install.',
    minutes: 8,
  },
  unlocks: 4,
}
