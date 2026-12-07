import { MAIN_JS_L29, VITE_CONFIG_L29 } from '../../content/configFiles'
import { MAIN_JS_L27 } from '../../content/courseJs'
import type { Lesson } from '../../engine/types'

/**
 * Lección 29 · Alias de rutas
 *
 * Hechos usados (documentación «resolve.alias» y ejecuciones reales de Vite 8.4.1 con el
 * proyecto de la lección 28, 6 dic 2026):
 * - Con '@': fileURLToPath(new URL('./src', import.meta.url)), el build es idéntico byte a
 *   byte al de las rutas relativas (mismo index-COVedwAi.js de 3,30 kB).
 * - Sin el alias, el build falla: «Rolldown failed to resolve import "@/css/style.css" from
 *   ".../src/js/main.js"» y dev responde 500: «Failed to resolve import "@/css/style.css"
 *   from "src/js/main.js". Does the file exist?» (plugin vite:import-analysis).
 */
export const lesson29: Lesson = {
  id: 29,
  phase: 9,
  title: 'Alias de rutas',
  track: 'advanced',
  objective:
    'Crear el alias @ para src/ y usarlo en los imports, para no depender de dónde está cada archivo.',
  steps: [
    {
      text: "Mira los imports de main.js: '../css/style.css', './utilidades.js', '../assets/images/portada.jpg'. Cada ruta depende de dónde está main.js. Si mueves el archivo a otra carpeta, hay que corregirlas todas.",
      visual: 'alias-resolver',
    },
    {
      text: "Un alias es un nombre corto para una carpeta. Con '@' apuntando a src/, '@/css/style.css' significa src/css/style.css desde cualquier archivo. Se define en vite.config.js, dentro de resolve.alias.",
    },
    {
      text: "La carpeta tiene que ser una ruta absoluta del disco. new URL('./src', import.meta.url) la calcula a partir de la ubicación de vite.config.js, y fileURLToPath la convierte en una ruta normal. Las dos funciones vienen de Node: import { fileURLToPath, URL } from 'node:url'.",
    },
    {
      text: 'El alias solo cambia cómo se escribe la ruta: el build es idéntico, byte a byte, al de las rutas relativas. Pero si usas @ sin definir el alias, Vite no encuentra el archivo: en dev da un error 500 y el build falla. La visual te enseña los dos mensajes reales.',
      visual: 'alias-resolver',
    },
  ],
  startState: { from: 'lesson-end', lesson: 28, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 29,
    run: [
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L29 },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L29 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Rutas relativas', filename: 'src/js/main.js', content: MAIN_JS_L27 },
    right: { label: 'Con el alias @', filename: 'src/js/main.js', content: MAIN_JS_L29 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Define el alias '@' para src/ en vite.config.js (resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }) y cambia los imports de src/js/main.js para que usen @: '@/css/style.css', '@/js/utilidades.js', '@/assets/images/…' y '@/js/contacto.js'.",
    validator:
      'alias:@=src && matches:import\\s*\\{[^}]*\\bfileURLToPath\\b[^}]*\\}\\s*from\\s*[\'"](node:)?url[\'"] && file-matches:src/js/main.js::import\\s*[\'"]@/css/style\\.css[\'"] && file-matches:src/js/main.js::from\\s*[\'"]@/js/utilidades\\.js[\'"] && file-not-matches:src/js/main.js::[\'"]\\.\\.?/ && no-broken-refs',
    hints: [
      'Son dos archivos: primero vite.config.js (el alias) y después main.js (los imports).',
      "En vite.config.js: la primera línea, import { fileURLToPath, URL } from 'node:url'. Dentro de defineConfig: resolve: { alias: { '@': … } }.",
      "En main.js, cada '../' o './' desde src/js pasa a '@/' con la carpeta completa: '../css/style.css' → '@/css/style.css' y './utilidades.js' → '@/js/utilidades.js'.",
    ],
    solution: {
      explanation:
        'Ejecuta npm run build: el resultado es el mismo que antes, con los mismos archivos y pesos. Para ver el error, borra el alias de vite.config.js y vuelve a construir.',
      actions: [
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L29 },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L29 },
      ],
    },
  },
  verification: [
    {
      question:
        "Con el alias '@' → src/, ¿a qué archivo apunta '@/js/utilidades.js' desde src/js/main.js?",
      options: ['src/js/js/utilidades.js', 'src/js/utilidades.js', 'js/utilidades.js'],
      answer: 1,
      explanation:
        'El alias sustituye @ por la carpeta src/, sin importar desde qué archivo se importe.',
      hints: ['@ vale src.', 'No depende de dónde está main.js.', 'Sustituye y lee la ruta.'],
    },
    {
      question: '¿Cambia el build al pasar de rutas relativas a @?',
      options: [
        'No: el resultado es idéntico, byte a byte',
        'Sí: el JS pesa más porque guarda los alias',
        'Sí: dist/ incluye una carpeta @',
      ],
      answer: 0,
      explanation:
        'Vite resuelve el alias al construir: en dist/ no queda rastro de él. Comprobado con Vite 8.4.1: el mismo archivo index-COVedwAi.js.',
      hints: ['Vuelve al paso 4.', 'El alias es para quien escribe el código.', 'Mira los pesos.'],
    },
    {
      question: '¿Qué pasa si main.js usa @ y vite.config.js no tiene el alias?',
      options: [
        'Vite busca en src/ por defecto y funciona',
        'Solo falla el build',
        'npm run dev da un error 500 («Failed to resolve import») y el build falla',
      ],
      answer: 2,
      explanation:
        'Sin el alias, @/css/style.css parece el nombre de un paquete de node_modules que no existe. Los dos comandos fallan.',
      hints: ['Prueba a quitar el alias.', 'Vite no adivina qué es @.', 'Mira la visual.'],
    },
  ],
  presenter: {
    keyIdea:
      'Un alias da un nombre fijo a una carpeta: los imports dejan de depender de la ubicación.',
    liveDemo:
      'Con el alias puesto, ejecuta npm run build y enseña los mismos pesos que antes. Después borra resolve.alias, guarda y enseña el error 500 en la vista previa y el fallo del build.',
    commonMistake:
      "Olvidar el import de fileURLToPath, o escribir '@/utilidades.js' sin la carpeta js/.",
    minutes: 12,
  },
  unlocks: 30,
}
