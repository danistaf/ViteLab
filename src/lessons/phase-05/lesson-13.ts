import type { Lesson } from '../../engine/types'
import { VITE_CONFIG_PAGES } from '../shared/projects'

/**
 * Lección 13 · La opción base y las rutas (demo estrella)
 *
 * Hechos usados (vite.dev/guide/static-deploy, 5 dic 2026):
 * - Para https://<USUARIO>.github.io/<REPO>/ la base es '/<REPO>/'.
 * - Para https://<USUARIO>.github.io/ o un dominio propio, la base es '/' (el valor por defecto).
 */
export const lesson13: Lesson = {
  id: 13,
  phase: 5,
  title: 'La opción base y las rutas',
  track: 'core',
  objective:
    'Entender por qué una web publicada en una subcarpeta de GitHub Pages pierde sus recursos y arreglarlo con la opción base de Vite.',
  steps: [
    {
      text: 'GitHub Pages publica cada repositorio en una subcarpeta con su nombre: https://alumno.github.io/mi-web/. Así quedaría tu dist/ si lo subieras ahora.',
      visual: 'pages-base',
    },
    {
      text: 'dist/index.html pide /assets/…, con barra inicial. La barra significa «desde la raíz del dominio», así que el navegador busca en alumno.github.io/assets/, fuera de /mi-web/: 404 y la página sale sin estilos.',
      visual: 'pages-base',
    },
    {
      text: "La solución es la opción base de Vite. Con base: '/mi-web/' en vite.config.js, el build antepone /mi-web/ a cada ruta. vite.config.js va en la raíz del proyecto, junto a package.json.",
    },
    {
      text: 'Crea vite.config.js con «+ Archivo», escribe la configuración y vuelve a ejecutar npm run build. La tabla tiene que quedar en verde. Si publicaras en alumno.github.io, sin subcarpeta, la base sería /.',
      visual: 'pages-base',
    },
  ],
  startState: { from: 'lesson-end', lesson: 12 },
  endState: {
    from: 'lesson-start',
    lesson: 13,
    patch: { add: { 'vite.config.js': { kind: 'text', content: VITE_CONFIG_PAGES } } },
    run: [{ type: 'command', input: 'npm run build' }],
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Sin base (404 en Pages)',
      filename: 'dist/index.html',
      content:
        '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n<script type="module" crossorigin src="/assets/index-….js"></script>\n<link rel="stylesheet" crossorigin href="/assets/index-….css">',
    },
    right: {
      label: "base: '/mi-web/'",
      filename: 'dist/index.html',
      content:
        '<link rel="icon" type="image/svg+xml" href="/mi-web/favicon.svg" />\n<script type="module" crossorigin src="/mi-web/assets/index-….js"></script>\n<link rel="stylesheet" crossorigin href="/mi-web/assets/index-….css">',
    },
    control: 'slider',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'vite.config.js',
    prompt:
      "Arregla la web publicada en https://alumno.github.io/mi-web/: crea vite.config.js en la raíz con base: '/mi-web/' y vuelve a generar dist/.",
    validator:
      'file-exists:vite.config.js && matches:base\\s*:\\s*["\'`]/mi-web/["\'`] && dist-base:/mi-web/',
    hints: [
      'El archivo se llama vite.config.js y va en la raíz, no en src/. Créalo con «+ Archivo».',
      "Dentro: import { defineConfig } from 'vite' y export default defineConfig({ base: '/mi-web/' }). Las dos barras importan.",
      'Después de guardar el archivo, ejecuta npm run build: dist/ solo cambia al construir de nuevo.',
    ],
    solution: {
      explanation:
        "Con base: '/mi-web/', el build escribe /mi-web/assets/… en dist/index.html. Publicado en alumno.github.io/mi-web/, cada recurso apunta dentro de la carpeta del repositorio y responde 200.",
      actions: [
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_PAGES },
        { type: 'command', input: 'npm run build' },
      ],
    },
  },
  verification: [
    {
      question:
        'Tu repositorio se llama portfolio y se publica en https://alumno.github.io/portfolio/. ¿Qué base pones?',
      options: ["'/mi-web/'", "'/portfolio/'", "'portfolio'"],
      answer: 1,
      explanation:
        'La base es el nombre del repositorio entre barras: la subcarpeta donde lo publica GitHub Pages.',
      hints: [
        'Mira la dirección de publicación.',
        'Va entre dos barras.',
        'El nombre del repositorio.',
      ],
    },
    {
      question: 'Cambias base en vite.config.js y subes dist/ sin volver a hacer build. ¿Qué pasa?',
      options: [
        'Sigue fallando: dist/ no cambia hasta el siguiente build',
        'Funciona: Vite lo aplica al momento',
        'GitHub Pages lee vite.config.js y lo corrige',
      ],
      answer: 0,
      explanation: 'La base se aplica al construir. Un dist/ anterior conserva las rutas viejas.',
      hints: [
        'Vuelve al paso 4.',
        '¿Quién escribe dist/index.html?',
        'GitHub Pages solo sirve archivos.',
      ],
    },
    {
      question:
        'Publicas tu web en tu dominio propio, www.miweb.es, en la raíz. ¿Qué base necesitas?',
      options: ["'/mi-web/'", "'/miweb/'", "'/' (el valor por defecto, puedes quitarla)"],
      answer: 2,
      explanation:
        'Si la web está en la raíz del dominio no hay subcarpeta: la base por defecto, /, es la correcta.',
      hints: [
        '¿Hay subcarpeta en la dirección?',
        'Lee el final del paso 4.',
        'El valor por defecto de base es /.',
      ],
    },
  ],
  presenter: {
    keyIdea:
      'En GitHub Pages un repositorio vive en una subcarpeta. base le dice a Vite esa subcarpeta para que todas las rutas de dist/ apunten dentro.',
    liveDemo:
      'Enseña la tabla en rojo, crea vite.config.js en directo, vuelve a hacer build y enseña la tabla en verde. Fíjate también en que npm run dev pasa a mostrar localhost:5173/mi-web/.',
    commonMistake:
      "Escribir base: 'mi-web' sin barras, poner un nombre distinto del repositorio u olvidar el build después de cambiar la configuración.",
    minutes: 12,
  },
  unlocks: 14,
}
