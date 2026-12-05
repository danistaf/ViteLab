import { CAPTURED } from '../../content/realOutputs'
import type { Lesson } from '../../engine/types'

/**
 * Lección 2 · Requisitos y entorno
 *
 * Hechos usados:
 * - Vite 8 necesita Node.js 20.19+ o 22.12+ (documentación oficial de Vite, 5 dic 2026).
 * - npm se instala junto con Node.js.
 * - Git no lo necesita Vite; el curso lo usa desde la fase 4.
 * - Las salidas de la terminal son las de un equipo real (src/content/realOutputs.ts).
 */
export const lesson02: Lesson = {
  id: 2,
  phase: 1,
  title: 'Requisitos y entorno',
  track: 'core',
  objective:
    'Comprobar que tu equipo tiene lo necesario para trabajar con Vite: Node.js en una versión compatible, npm y Git.',
  steps: [
    {
      text: 'Vite es una herramienta escrita para Node.js: se instala y se lanza con npm, el gestor de paquetes que viene con Node. Antes de crear el proyecto, comprueba qué tienes instalado.',
      visual: 'env-check',
    },
    {
      text: 'Vite 8 pide Node 20.19 o superior, o 22.12 o superior. Elige versiones en el comprobador: un número de versión se lee de izquierda a derecha, primero la versión principal.',
      visual: 'env-check',
    },
    {
      text: 'Cada herramienta responde a una pregunta en la terminal: node -v, npm -v y git --version. Git no lo necesita Vite, pero lo usarás en la fase 4 para guardar el historial y publicar tu web.',
    },
    {
      text: `La terminal de la derecha está simulada con respuestas copiadas de un equipo real (Node ${CAPTURED.node}). En tu ordenador verás tus versiones. Si un comando no se reconoce, esa herramienta no está instalada.`,
    },
  ],
  startState: { from: 'empty' },
  endState: { from: 'empty' },
  demo: { type: 'terminal', commands: ['node -v', 'npm -v', 'git --version'] },
  challenge: {
    type: 'terminal',
    prompt:
      'Revisa tu entorno en la terminal: consulta, en este orden, la versión de Node, la de npm y la de Git. Después decide si ese equipo puede usar Vite 8.',
    expected: [['node -v', 'node --version'], ['npm -v', 'npm --version'], 'git --version'],
    hints: [
      'Son tres comandos, uno por herramienta: node, npm y git.',
      'Node y npm aceptan la opción corta -v. Git usa la opción larga --version.',
      'Escribe node -v, después npm -v y por último git --version.',
    ],
    solution: {
      explanation: `node -v responde ${CAPTURED.node}, que cumple el mínimo de Vite 8 (22.12 o superior en la rama 22). npm -v da ${CAPTURED.npm} y git --version confirma que Git está instalado.`,
      actions: [
        { type: 'command', input: 'node -v' },
        { type: 'command', input: 'npm -v' },
        { type: 'command', input: 'git --version' },
      ],
    },
  },
  verification: [
    {
      question: 'Un compañero tiene Node v20.11.1. ¿Puede usar Vite 8?',
      options: [
        'Sí: cualquier Node 20 vale',
        'No: en la rama 20 necesita la 20.19 o superior',
        'Solo si instala Git',
      ],
      answer: 1,
      explanation:
        'Vite 8 pide Node 20.19+ o 22.12+. La 20.11 es anterior a la 20.19, así que tiene que actualizar Node.',
      hints: [
        'Pruébalo en el comprobador del paso 2.',
        'Compara el segundo número: 11 frente a 19.',
        'Git no tiene nada que ver con que Vite arranque.',
      ],
    },
    {
      question: '¿Cómo se instala npm?',
      options: [
        'Viene incluido al instalar Node.js',
        'Lo instala Vite la primera vez',
        'Se descarga con Git',
      ],
      answer: 0,
      explanation:
        'npm es el gestor de paquetes de Node.js y se instala con él. Por eso basta con instalar Node.',
      hints: [
        'Vuelve al paso 1.',
        'Vite se instala con npm, así que npm tiene que existir antes.',
        'npm significa «Node Package Manager».',
      ],
    },
    {
      question: '¿Para qué necesitarás Git en este curso?',
      options: [
        'Para que Vite arranque',
        'Para convertir el CSS',
        'Para guardar el historial del proyecto y publicarlo en GitHub',
      ],
      answer: 2,
      explanation:
        'Vite funciona sin Git. Git guarda versiones de tu proyecto y lo usarás desde la fase 4 para subirlo a GitHub y publicarlo.',
      hints: [
        'El paso 3 lo menciona.',
        'Vite no depende de Git para arrancar.',
        'Piensa en el historial de cambios y en GitHub.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'Vite funciona sobre Node.js. Antes de empezar, comprueba Node (20.19+ o 22.12+), npm (viene con Node) y Git (para la fase 4).',
    liveDemo:
      'Abre una terminal real y ejecuta node -v, npm -v y git --version. Después, en el comprobador, prueba v20.11.1 y v22.14.0 y pregunta por qué una vale y la otra no.',
    commonMistake:
      'Tener una versión antigua de Node y no saberlo: Vite falla al arrancar. También confundir node -v con npm -v.',
    minutes: 6,
  },
  unlocks: 3,
}
