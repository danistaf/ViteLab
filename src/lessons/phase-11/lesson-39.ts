import type { Lesson } from '../../engine/types'

/** README.md del proyecto: qué es, cómo se trabaja con él y dónde está cada cosa */
export const README_L39 = `# Mi web

Web personal hecha con Vite, HTML, CSS y JavaScript sin framework. Se publica en GitHub Pages.

## Cómo trabajar

- \`npm install\`: instala las dependencias (una vez, después de clonar).
- \`npm run dev\`: servidor de desarrollo en http://localhost:3000/.
- \`npm test\`: pruebas de src/js/utilidades.js con Vitest.
- \`npm run build\`: construye la web en dist/ (y el mapa del bundle en stats.html).
- \`npm run preview\`: sirve dist/ para revisarla antes de publicar.

## Estructura

- \`index.html\`: la página. Carga src/js/main.js.
- \`src/js/main.js\`: punto de entrada. Solo monta las secciones.
- \`src/js/secciones/\`: una parte de la página por archivo (portada, pie, contacto).
- \`src/js/utilidades.js\`: funciones sin DOM, con sus pruebas en utilidades.test.js.
- \`src/css/\`, \`src/assets/\` y \`public/\`: estilos, imágenes y archivos que se copian tal cual.

## Convenciones

- Archivos y carpetas en minúsculas con guiones. Funciones en camelCase, con un verbo.
- Una sección nueva: un archivo en src/js/secciones/ que exporta mostrarAlgo(contenedor).
`

/**
 * Lección 39 · Responsabilidades, mantenimiento y escalabilidad
 *
 * Sin salidas nuevas de Vite: la lección repasa el proyecto de la 38 y añade README.md, que no
 * forma parte del build (Vite solo procesa lo que alcanza index.html).
 */
export const lesson39: Lesson = {
  id: 39,
  phase: 11,
  title: 'Responsabilidades, mantenimiento y escalabilidad',
  track: 'advanced',
  objective:
    'Dar a cada módulo una sola responsabilidad, dejar el proyecto preparado para crecer y documentarlo para quien llegue después (también tú dentro de seis meses).',
  steps: [
    {
      text: 'Una responsabilidad es una razón para cambiar un archivo. portada.js cambia si cambia la portada; utilidades.js, si cambia cómo se calcula algo. Un archivo con muchas razones para cambiar es el que acaba roto cuando tocas otra cosa. Mira qué hace cada módulo de tu proyecto.',
      visual: 'responsibility-check',
    },
    {
      text: 'Fíjate en la columna de pruebas: utilidades.js tiene, porque no toca el DOM y sus funciones reciben datos y devuelven datos. Las secciones pintan HTML y son más difíciles de probar. Por eso conviene que la lógica (formatear, calcular, validar) viva en funciones sin DOM.',
      visual: 'responsibility-check',
    },
    {
      text: 'Escalabilidad, en un proyecto así, es que crecer no obligue a reorganizarlo todo. Una sección de servicios sería un archivo nuevo, src/js/secciones/servicios.js, con mostrarServicios(contenedor), y una línea en main.js. Lo demás no se toca.',
      visual: 'architecture-map',
    },
    {
      text: 'Mantenimiento es todo lo que hace falta para que el proyecto siga funcionando: actualizar dependencias (npm outdated te dice cuáles tienen versión nueva), ejecutar las pruebas antes de publicar y saber cómo está hecho. Para lo último está README.md.',
    },
    {
      text: 'README.md es lo primero que GitHub enseña de un repositorio. Un buen README dice qué es el proyecto, cómo se arranca (los scripts de package.json), dónde está cada cosa y qué convenciones sigue. Vite no lo usa: no llega a dist/.',
    },
  ],
  startState: { from: 'lesson-end', lesson: 38, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 39,
    run: [{ type: 'write', path: 'README.md', content: README_L39 }],
  },
  demo: { type: 'visual', visual: 'responsibility-check' },
  challenge: {
    type: 'edit-file',
    file: 'README.md',
    prompt:
      'Crea README.md en la raíz del proyecto. Tiene que decir qué es el proyecto, cómo se trabaja con él (al menos npm run dev, npm test y npm run build) y cómo está organizado (menciona src/js/secciones/).',
    validator:
      'file-matches:README.md::^#\\s+\\S && file-matches:README.md::npm run dev && file-matches:README.md::npm (run )?test && file-matches:README.md::npm run build && file-matches:README.md::secciones',
    hints: [
      'README.md va en la raíz, junto a package.json. Empieza con un título: # Mi web.',
      'Para los comandos, mira los scripts de package.json: dev, build, preview y test.',
      'En la estructura, una línea por carpeta importante: src/js/secciones/, src/js/utilidades.js, public/…',
    ],
    solution: {
      explanation:
        'README.md queda en la raíz. npm run build no cambia: Vite solo procesa lo que alcanza index.html, y el README no está entre eso.',
      actions: [{ type: 'write', path: 'README.md', content: README_L39 }],
    },
  },
  verification: [
    {
      question: '¿Qué módulo del proyecto es el más fácil de probar con Vitest, y por qué?',
      options: [
        'main.js, porque lo importa index.html',
        'utilidades.js, porque sus funciones no tocan el DOM: reciben datos y devuelven datos',
        'portada.js, porque es el más corto',
      ],
      answer: 1,
      explanation:
        'Una función sin DOM se prueba con una línea: expect(formatearPrecio(49)).toMatch(…). Para probar una sección haría falta simular una página.',
      hints: ['Mira la columna Pruebas.', '¿Cuál tiene ya pruebas?', 'Vuelve al paso 2.'],
    },
    {
      question: 'Quieres añadir una sección de servicios. ¿Qué cambia en el proyecto?',
      options: [
        'Un archivo nuevo en src/js/secciones/ y una línea en main.js',
        'Hay que reorganizar todas las carpetas',
        'Se escribe dentro de portada.js',
      ],
      answer: 0,
      explanation: 'Esa es la idea de una arquitectura que escala: crecer añade, no reorganiza.',
      hints: ['Vuelve al paso 3.', 'Sigue el patrón de las otras secciones.', '¿Qué hace main.js?'],
    },
    {
      question: '¿Llega README.md a dist/ al hacer npm run build?',
      options: [
        'Sí, como todos los archivos de la raíz',
        'Solo si se enlaza desde el pie',
        'No: Vite construye lo que alcanza desde index.html (y copia public/)',
      ],
      answer: 2,
      explanation:
        'README.md es para las personas que trabajan en el proyecto; en GitHub se ve en la página del repositorio.',
      hints: ['¿Qué procesa Vite?', 'README.md no está en public/.', 'Vuelve al paso 5.'],
    },
  ],
  presenter: {
    keyIdea:
      'Una tarea por módulo, la lógica sin DOM y un README al día: así el proyecto crece sin romperse y cualquiera puede retomarlo.',
    liveDemo:
      'Recorre la tabla de responsabilidades y pregunta qué módulo se puede probar. Explica dónde iría una sección de servicios. Escribe el README con el grupo, leyendo los scripts de package.json.',
    commonMistake:
      'Escribir un README genérico que no dice cómo se arranca el proyecto, o meter cálculos dentro de las secciones (con el DOM) en lugar de en utilidades.js.',
    minutes: 15,
  },
  unlocks: 40,
}
