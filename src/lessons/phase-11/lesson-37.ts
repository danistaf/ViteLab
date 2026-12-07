import { MAIN_JS_L30 } from '../../content/configFiles'
import { MAIN_JS_L37, PIE_JS_L37, PORTADA_JS_L37 } from '../../content/architectureFiles'
import type { Lesson } from '../../engine/types'

/**
 * Lección 37 · Arquitectura del proyecto
 *
 * Hechos usados (build y servidor de desarrollo reales de Vite 8.4.1 con el proyecto de la
 * lección 36 reorganizado, 7 dic 2026):
 * - main.js repartido en src/js/secciones/ (portada.js, pie.js y contacto.js movido):
 *   «✓ 12 modules transformed.» (antes 10), index-….js 3,38 kB (antes 3,34 kB) y
 *   contacto-….js idéntico (mismo hash). npm run dev sirve cada módulo por separado.
 */
export const lesson37: Lesson = {
  id: 37,
  phase: 11,
  title: 'Arquitectura del proyecto',
  track: 'advanced',
  objective:
    'Repartir el código de main.js en módulos con una tarea cada uno y organizar las carpetas para que el proyecto se entienda de un vistazo.',
  steps: [
    {
      text: 'Abre src/js/main.js: pinta la portada, escribe el pie, lee variables de entorno y carga el contacto. Funciona, pero cada cosa nueva lo hará más largo y más difícil de leer. Mira en la visual cómo está organizado tu proyecto ahora.',
      visual: 'architecture-map',
    },
    {
      text: 'La arquitectura es cómo repartes el código: qué va en cada archivo y quién importa a quién. Una forma sencilla para una web como la tuya: un punto de entrada (main.js) que solo monta la página, una carpeta secciones/ con una parte de la página por archivo y utilidades.js con funciones que no tocan el DOM.',
    },
    {
      text: 'Cada sección exporta una función que recibe dónde pintar: mostrarPortada(contenedor) y mostrarPie(pie). Así main.js queda en unas pocas líneas que se leen como un índice: monta la portada, monta el pie, prepara el contacto.',
    },
    {
      text: "contacto.js también es una sección: muévelo a src/js/secciones/ y cambia la ruta del import(). Gracias al alias @, las rutas no dependen de dónde está cada archivo: '@/js/secciones/contacto.js' vale desde cualquier sitio.",
      visual: 'architecture-map',
    },
    {
      text: 'Para el navegador no cambia nada: la página es la misma. El build real tiene 12 módulos en lugar de 10 (portada.js y pie.js) y el JS pasa de 3,34 kB a 3,38 kB, apenas 40 bytes. contacto-….js es idéntico, con el mismo hash.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 36, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 37,
    run: [
      { type: 'move', from: 'src/js/contacto.js', to: 'src/js/secciones/contacto.js' },
      { type: 'write', path: 'src/js/secciones/portada.js', content: PORTADA_JS_L37 },
      { type: 'write', path: 'src/js/secciones/pie.js', content: PIE_JS_L37 },
      { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L37 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Todo en main.js', filename: 'src/js/main.js', content: MAIN_JS_L30 },
    right: { label: 'Repartido en secciones', filename: 'src/js/main.js', content: MAIN_JS_L37 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/main.js',
    prompt: `Reparte main.js en secciones. Crea src/js/secciones/portada.js con una función mostrarPortada(contenedor) que pinte la portada (con sus imports de imágenes y de saludar) y src/js/secciones/pie.js con mostrarPie(pie). Mueve contacto.js a src/js/secciones/ y cambia la ruta de su import(). main.js tiene que quedar así:\n\n${MAIN_JS_L37}`,
    validator:
      'file-matches:src/js/secciones/portada.js::export\\s+function\\s+mostrarPortada && file-matches:src/js/secciones/pie.js::export\\s+function\\s+mostrarPie && file-exists:src/js/secciones/contacto.js && file-missing:src/js/contacto.js && file-not-matches:src/js/main.js::innerHTML && file-matches:src/js/main.js::secciones/contacto\\.js && no-broken-refs',
    hints: [
      "Empieza por portada.js: copia el bloque de innerHTML de main.js dentro de una función exportada y cambia document.querySelector('#app') por el parámetro contenedor.",
      'portada.js necesita sus propios imports: saludar de @/js/utilidades.js y las dos imágenes. pie.js necesita anioActual.',
      'Para mover contacto.js usa «Mover o renombrar» en el panel Proyecto: src/js/secciones/contacto.js. Después cambia el import() de main.js.',
    ],
    solution: {
      explanation:
        'npm run build da «✓ 12 modules transformed.» y un index-….js de 3,38 kB. En la visual, main.js tiene ahora unas pocas líneas y cada sección, su archivo.',
      actions: [
        { type: 'move', from: 'src/js/contacto.js', to: 'src/js/secciones/contacto.js' },
        { type: 'write', path: 'src/js/secciones/portada.js', content: PORTADA_JS_L37 },
        { type: 'write', path: 'src/js/secciones/pie.js', content: PIE_JS_L37 },
        { type: 'write', path: 'src/js/main.js', content: MAIN_JS_L37 },
      ],
    },
  },
  verification: [
    {
      question: 'Tras repartir main.js en secciones, ¿cambia lo que ve el visitante?',
      options: [
        'Sí: la página carga más despacio',
        'No: la página es la misma; cambia cómo está organizado el código',
        'Sí: cada sección se descarga aparte',
      ],
      answer: 1,
      explanation:
        'El build real junta portada.js y pie.js en el mismo index-….js (3,38 kB frente a 3,34 kB). Solo contacto.js va aparte, como antes, porque se carga con import().',
      hints: [
        'Vuelve al paso 5.',
        '¿Cuántos archivos JS hay en dist/?',
        'El empaquetador junta los módulos.',
      ],
    },
    {
      question: '¿Qué debería hacer main.js en esta arquitectura?',
      options: [
        'Montar la página llamando a las secciones, sin los detalles de cada una',
        'Todo el código de la web, para tenerlo junto',
        'Solo importar el CSS',
      ],
      answer: 0,
      explanation:
        'Es el punto de entrada: se lee como un índice de la página. Los detalles viven en cada sección.',
      hints: ['Mira main.js en la demo.', 'Piensa en un índice.', 'Vuelve al paso 3.'],
    },
    {
      question: '¿Por qué mostrarPortada recibe el contenedor en lugar de buscar #app ella misma?',
      options: [
        'Porque document no existe dentro de un módulo',
        'Porque es obligatorio en Vite',
        'Para que la sección no dependa de cómo es index.html: quien la llama decide dónde pintar',
      ],
      answer: 2,
      explanation:
        'Así la misma función sirve en otra página o en otro contenedor, y main.js es el único que conoce la estructura de index.html.',
      hints: ['¿Quién conoce index.html?', 'Piensa en reutilizar la sección.', 'Vuelve al paso 3.'],
    },
  ],
  presenter: {
    keyIdea:
      'La arquitectura es repartir el código para que cada archivo tenga una tarea y el proyecto se entienda de un vistazo.',
    liveDemo:
      'Enseña el mapa con main.js haciendo de todo. Extrae la portada en vivo, después el pie, mueve contacto.js y vuelve al mapa. Termina con npm run build: el mismo resultado, 12 módulos.',
    commonMistake:
      'Olvidar los imports en el archivo nuevo (saludar, las imágenes) o mover contacto.js sin cambiar la ruta del import().',
    minutes: 25,
  },
  unlocks: 38,
}
