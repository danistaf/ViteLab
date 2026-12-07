import {
  ESLINT_CONFIG,
  ESLINT_CONFIG_NO_GLOBALS,
  MAIN_JS_L46,
  PACKAGE_JSON_L46,
} from '../../content/qualityFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 46 · ESLint
 *
 * Parte del final de la lección 45 (el proyecto multipágina con menú).
 *
 * Hechos usados (ejecuciones reales con ESLint 10.16.0, @eslint/js 10.0.1 y globals 17.15.0
 * sobre ese proyecto, 7 dic 2026; documentación de eslint.org):
 * - npm install -D eslint @eslint/js globals: «added 79 packages».
 * - Sin eslint.config.js: «ESLint couldn't find an eslint.config.* file» (código 2). Desde
 *   ESLint 9 la configuración es eslint.config.js («flat config»); .eslintrc ya no se lee.
 * - Con la configuración del curso, npm run lint da 1 error: 'formatearPrecio' is defined but
 *   never used (src/js/main.js, línea 2, columna 31). Quitándolo del import, no escribe nada.
 * - Sin globals.browser salen 7 errores: 'document' y 'console' is not defined.
 * - Sin globalIgnores(['dist']) revisa 11 archivos en vez de 7 (también los de dist/).
 */
export const lesson46: Lesson = {
  id: 46,
  phase: 13,
  title: 'ESLint',
  track: 'advanced',
  objective:
    'Instalar y configurar ESLint para que revise el JavaScript del proyecto y encuentre errores antes de que lleguen al navegador.',
  steps: [
    {
      text: 'Un linter lee tu código sin ejecutarlo y avisa de lo que huele a error: una variable que nadie usa, un nombre que no existe, una comparación que siempre da lo mismo. ESLint es el linter de JavaScript más usado.',
    },
    {
      text: 'Se instala con dos compañeros: npm install -D eslint @eslint/js globals. @eslint/js trae las reglas recomendadas y globals, la lista de nombres que existen en el navegador (document, window, console…).',
    },
    {
      text: 'Si lo ejecutas ya (npx eslint .), falla: desde ESLint 9 la configuración vive en eslint.config.js, y todavía no existe. Los antiguos .eslintrc ya no se leen.',
    },
    {
      text: "eslint.config.js exporta una lista de bloques. globalIgnores(['dist']) deja fuera el código que genera Vite. El bloque siguiente dice a qué archivos se aplica (files), qué reglas usa (js/recommended) y en qué entorno se ejecuta el código (globals.browser).",
    },
    {
      text: 'Añade el script "lint": "eslint ." a package.json y ejecuta npm run lint. Cada aviso dice archivo, línea:columna, el problema y la regla. Este es el informe de tu proyecto, en directo:',
      visual: 'eslint-report',
    },
    {
      text: 'formatearPrecio se importa en main.js pero no se usa. Quítalo del import y vuelve a ejecutar npm run lint: si todo está bien, ESLint no escribe nada. Prueba en la visual qué pasa sin globals.browser o sin globalIgnores.',
      visual: 'eslint-report',
    },
  ],
  startState: { from: 'lesson-end', lesson: 45, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 46,
    run: [
      { type: 'command', input: 'npm install -D eslint @eslint/js globals' },
      { type: 'write', path: 'eslint.config.js', content: ESLINT_CONFIG },
      { type: 'write', path: 'package.json', content: PACKAGE_JSON_L46 },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L46 },
      { type: 'command', input: 'npm run lint' },
    ],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Sin globals.browser',
      filename: 'eslint.config.js',
      content: ESLINT_CONFIG_NO_GLOBALS,
    },
    right: {
      label: 'Configuración del curso',
      filename: 'eslint.config.js',
      content: ESLINT_CONFIG,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'eslint.config.js',
    prompt:
      'Instala ESLint (npm install -D eslint @eslint/js globals), crea eslint.config.js con las reglas recomendadas, los nombres del navegador y dist ignorada, añade el script "lint": "eslint ." a package.json y arregla lo que encuentre npm run lint hasta que no diga nada.',
    validator:
      'installed:eslint && installed:@eslint/js && installed:globals && eslint:config && file-matches:package.json::"lint":\\s*"eslint \\.?" && eslint:clean',
    hints: [
      'Orden: instalar, crear eslint.config.js, añadir el script lint y ejecutar npm run lint.',
      "El archivo importa js de '@eslint/js', globals de 'globals' y { defineConfig, globalIgnores } de 'eslint/config'. Dentro: globalIgnores(['dist']) y un bloque con files, plugins: { js }, extends: ['js/recommended'] y languageOptions: { globals: globals.browser }.",
      'El aviso que queda está en src/js/main.js, línea 2: quita formatearPrecio de las llaves del import.',
    ],
    solution: {
      explanation:
        'Con la configuración del curso, npm run lint no escribe nada más que la cabecera del script: no hay problemas.',
      actions: [
        { type: 'command', input: 'npm install -D eslint @eslint/js globals' },
        { type: 'write', path: 'eslint.config.js', content: ESLINT_CONFIG },
        { type: 'write', path: 'package.json', content: PACKAGE_JSON_L46 },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L46 },
        { type: 'command', input: 'npm run lint' },
      ],
    },
  },
  verification: [
    {
      question: '¿Qué significa «2:31» en un aviso de ESLint?',
      options: [
        'Que hay 2 errores y 31 avisos',
        'Línea 2, columna 31 del archivo',
        'La versión 2.31 de la regla',
      ],
      answer: 1,
      explanation:
        'ESLint señala el sitio exacto: en main.js, la línea 2 es el import y la columna 31 es donde empieza formatearPrecio.',
      hints: ['Mira el informe del paso 5.', 'Va delante de cada aviso.', 'Cuenta caracteres.'],
    },
    {
      question: '¿Por qué hace falta globals.browser en eslint.config.js?',
      options: [
        'Para que ESLint funcione en el navegador',
        'Para que revise los archivos HTML',
        'Para que sepa que document, window o console existen al ejecutar el código',
      ],
      answer: 2,
      explanation:
        'Sin esa lista, la regla no-undef no sabe que el código corre en un navegador y da 7 errores: «document is not defined».',
      hints: ['Prueba la opción en la visual.', '¿Qué regla se queja?', 'no-undef.'],
    },
    {
      question: '¿Qué hace ESLint si no encuentra eslint.config.js?',
      options: [
        'Falla y explica que desde la versión 9 la configuración va en eslint.config.*',
        'Usa las reglas recomendadas por defecto',
        'Busca un archivo .eslintrc.json',
      ],
      answer: 0,
      explanation:
        'Es el primer error que aparece al instalarlo: «ESLint couldn’t find an eslint.config.* file». Los .eslintrc ya no se leen.',
      hints: ['Vuelve al paso 3.', 'Desde ESLint 9.', '«flat config».'],
    },
  ],
  presenter: {
    keyIdea:
      'ESLint encuentra errores sin ejecutar el código, y te dice el archivo, la línea y la regla.',
    liveDemo:
      'Instala, ejecuta npx eslint . sin configuración (error), crea eslint.config.js y ejecuta npm run lint: sale formatearPrecio. Quítalo. En la visual, quita globals.browser y enseña los 7 errores.',
    commonMistake:
      'Crear un .eslintrc.json siguiendo un tutorial antiguo, olvidar globals.browser o no ignorar dist/.',
    minutes: 20,
  },
  unlocks: 47,
}
