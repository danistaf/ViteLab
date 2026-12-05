import { REAL_DIST_INDEX_HTML } from '../../content/realOutputs'
import type { Lesson } from '../../engine/types'
import { installArtifacts, vanillaTemplate } from '../shared/projects'

const template = vanillaTemplate('mi-web')
const sourceHtml = template['index.html']?.kind === 'text' ? template['index.html'].content : ''

/**
 * Lección DE EJEMPLO para probar el motor (Hito 2). No es una lección del curso:
 * las 58 lecciones reales se escriben a partir del Hito 3.
 */
export const exampleLesson: Lesson = {
  id: 0,
  phase: 0,
  title: 'Lección de ejemplo del motor',
  track: 'core',
  placeholder: true,
  objective:
    'Comprobar que terminal, árbol, editor, vista previa, simulador, comparador y retos funcionan juntos.',
  steps: [
    {
      text: 'Esta lección de ejemplo recorre el motor. Las lecciones reales llegarán en el siguiente hito.',
    },
    {
      text: 'En la terminal, crea un proyecto: npm create vite@latest mi-web -- --template vanilla. Verás aparecer los archivos en el panel Proyecto, marcados como nuevos.',
    },
    {
      text: 'Entra en la carpeta (cd mi-web), instala (npm install) y arranca el servidor (npm run dev). La vista previa mostrará la página y el simulador, cada módulo pedido.',
    },
    {
      text: 'Con el servidor en marcha, abre src/style.css y cambia un color: la vista previa se actualiza sin recargar. Si cambias src/counter.js, la página se recarga entera.',
    },
    {
      text: 'Para terminar, para el servidor (q) y prueba npm run build y npm run preview. Abajo tienes el reto y la verificación.',
    },
  ],
  startState: { from: 'empty' },
  endState: { from: 'empty', patch: { add: { ...template, ...installArtifacts('mi-web') } } },
  demo: {
    type: 'compare',
    control: 'toggle',
    highlight: ['lines'],
    left: { label: 'index.html (código fuente)', content: sourceHtml, filename: 'index.html' },
    right: {
      label: 'dist/index.html (build real)',
      content: REAL_DIST_INDEX_HTML,
      filename: 'dist/index.html',
    },
  },
  challenge: {
    type: 'terminal',
    prompt:
      'Crea el proyecto mi-web con la plantilla vanilla, instala sus dependencias y arranca el servidor de desarrollo.',
    expected: [
      'npm create vite@latest mi-web -- --template vanilla',
      'cd mi-web',
      'npm install',
      'npm run dev',
    ],
    hints: [
      'Son cuatro comandos: crear, entrar en la carpeta, instalar y arrancar.',
      'Después de crear el proyecto, la terminal te muestra los tres comandos siguientes.',
      'npm create vite@latest mi-web -- --template vanilla, cd mi-web, npm install y npm run dev.',
    ],
    solution: {
      explanation:
        'create-vite genera los archivos; cd te lleva dentro; npm install descarga Vite en node_modules/; npm run dev arranca el servidor de desarrollo.',
      actions: [
        { type: 'command', input: 'npm create vite@latest mi-web -- --template vanilla' },
        { type: 'command', input: 'cd mi-web' },
        { type: 'command', input: 'npm install' },
        { type: 'command', input: 'npm run dev' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué crea npm install en el proyecto?',
      options: [
        'La carpeta dist/',
        'La carpeta node_modules/ y package-lock.json',
        'El archivo index.html',
      ],
      answer: 1,
      explanation:
        'npm install descarga las dependencias en node_modules/ y anota las versiones exactas en package-lock.json. dist/ lo crea el build.',
      hints: [
        'Piensa en qué necesita descargar el proyecto.',
        'dist/ aparece con otro comando.',
        'Mira el árbol justo después de npm install.',
      ],
    },
    {
      question:
        'Con npm run dev en marcha cambias un color en src/style.css. ¿Qué pasa en el navegador?',
      options: [
        'Se recarga la página entera',
        'El color cambia sin recargar la página',
        'Nada hasta hacer build',
      ],
      answer: 1,
      explanation:
        'Vite aplica los cambios de CSS en caliente (HMR): el navegador cambia el estilo sin recargar y conserva lo que hubiera en la página.',
      hints: [
        'Prueba a hacerlo en el panel Proyecto.',
        'Fíjate en el aviso verde de la vista previa.',
        'HMR significa sustitución de módulos en caliente.',
      ],
    },
  ],
  presenter: {
    keyIdea: 'Lección de ejemplo: el motor completo en una sola pantalla.',
    liveDemo:
      'Crear, instalar, arrancar; cambiar style.css y luego counter.js para comparar HMR y recarga completa.',
    commonMistake: 'Olvidar el cd antes de npm install.',
    minutes: 5,
  },
  unlocks: null,
}
