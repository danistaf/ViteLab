import { UTILIDADES_TEST, VITE_CONFIG_L31, VITE_CONFIG_L32 } from '../../content/configFiles'
import type { Lesson } from '../../engine/types'

/** La prueba que funciona: \s acepta el espacio duro que pone Intl.NumberFormat */
export const UTILIDADES_TEST_L32 = UTILIDADES_TEST.replace(
  "toBe('49,00 €')",
  'toMatch(/^49,00\\s€$/)',
)

/** package.json tras npm install -D vitest y el script "test" */
export const PACKAGE_JSON_L32 = `{
  "name": "mi-web",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "devDependencies": {
    "autoprefixer": "^10.7.1",
    "sharp": "^0.35.6",
    "svgo": "^4.1.0",
    "vite": "^8.4.0",
    "vite-imagetools": "^12.0.2",
    "vite-plugin-image-optimizer": "^2.0.3",
    "vitest": "^5.1.2"
  },
  "browserslist": [
    "defaults",
    "safari >= 15"
  ]
}
`

/**
 * Lección 32 · Proxy del servidor y pruebas con Vitest
 *
 * Hechos usados (documentación «server.proxy» y guía de Vitest, y ejecuciones reales con el
 * proyecto de la lección 31, 6 dic 2026, Vite 8.4.1 y Vitest 5.1.2):
 * - fetch('/api/mensaje') sin proxy: 200 text/html (index.html); con Accept JSON, 404.
 *   Con proxy y sin API: 502 y «[vite] http proxy error: /api/mensaje». Con API: 200 JSON.
 * - npm install -D vitest: «added 19 packages».
 * - expect(formatearPrecio(49)).toBe('49,00 €') falla: «expected '49,00 €' to be '49,00 €'
 *   // Object.is equality». Intl pone un espacio duro (U+00A0). Con toMatch(/^49,00\s€$/) pasa.
 */
export const lesson32: Lesson = {
  id: 32,
  phase: 9,
  title: 'Proxy del servidor y pruebas con Vitest',
  track: 'advanced',
  objective:
    'Reenviar las peticiones a una API con server.proxy y comprobar las funciones del proyecto con pruebas de Vitest.',
  steps: [
    {
      text: 'Imagina una API en http://localhost:3001 que da los mensajes del formulario. Tu web está en localhost:3000: para el navegador son orígenes distintos y la API tendría que permitirlo (CORS). Además, en producción la API estará en otra dirección.',
    },
    {
      text: "server.proxy resuelve las dos cosas: con proxy: { '/api': 'http://localhost:3001' }, tu código pide fetch('/api/mensaje') a Vite y Vite se lo reenvía a la API. Mira los tres casos reales en la visual: sin proxy, con proxy pero sin API y con API.",
      visual: 'proxy-flow',
    },
    {
      text: 'El proxy solo existe en npm run dev. El build es una carpeta de archivos: en GitHub Pages no hay servidor de Vite que reenvíe nada. En producción, la API necesita su propia dirección (por ejemplo, en una variable VITE_URL_API).',
    },
    {
      text: 'Ahora las pruebas. Vitest ejecuta funciones de tu proyecto y comprueba que devuelven lo esperado. Se instala con npm install -D vitest y se lanza con un script: "test": "vitest run". Busca archivos que terminan en .test.js.',
    },
    {
      text: "Una prueba: describe agrupa, it describe un caso y expect compara. expect(saludar('Ana')).toBe('Hola, Ana') pasa. expect(formatearPrecio(49)).toBe('49,00 €') falla aunque los textos parezcan iguales: Intl.NumberFormat pone un espacio duro (U+00A0) antes del €. La visual compara carácter a carácter.",
      visual: 'vitest-run',
    },
    {
      text: 'La solución es comprobar lo que importa: toMatch(/^49,00\\s€$/). \\s acepta cualquier espacio, también el duro. Las pruebas no solo encuentran errores: también te enseñan cómo funciona de verdad tu código.',
      visual: 'vitest-run',
    },
  ],
  startState: { from: 'lesson-end', lesson: 31, patch: {} },
  endState: {
    from: 'lesson-start',
    lesson: 32,
    run: [
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L32 },
      { type: 'command', input: 'npm install -D vitest' },
      { type: 'write', path: 'package.json', content: PACKAGE_JSON_L32 },
      { type: 'write', path: 'src/js/utilidades.test.js', content: UTILIDADES_TEST_L32 },
    ],
  },
  demo: {
    type: 'compare',
    left: { label: 'Sin proxy', filename: 'vite.config.js', content: VITE_CONFIG_L31 },
    right: { label: 'Con server.proxy', filename: 'vite.config.js', content: VITE_CONFIG_L32 },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/js/utilidades.test.js',
    prompt: `Añade a server, en vite.config.js, proxy: { '/api': 'http://localhost:3001' }. Instala Vitest (npm install -D vitest), añade a package.json el script "test": "vitest run" y crea src/js/utilidades.test.js con esta prueba. Ejecuta npm test, mira por qué falla y arréglala para que pasen las dos.\n\n${UTILIDADES_TEST}`,
    validator:
      'proxy:/api=http://localhost:3001 && installed:vitest && file-matches:package.json::"test"\\s*:\\s*"vitest( run)?" && vitest:2',
    hints: [
      'Son cuatro cambios: el proxy en vite.config.js, la instalación, el script de package.json y el archivo de prueba. Después, npm test.',
      'La prueba del precio falla porque Intl pone un espacio duro antes del €, no uno normal. Mira la visual: el carácter distinto está marcado.',
      "Cambia toBe('49,00 €') por toMatch(/^49,00\\s€$/): \\s acepta cualquier espacio.",
    ],
    solution: {
      explanation:
        'npm test muestra «Test Files 1 passed (1)» y «Tests 2 passed (2)». Con la prueba original verías «Tests 1 failed | 1 passed (2)» y el mensaje de Object.is.',
      actions: [
        { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L32 },
        { type: 'command', input: 'npm install -D vitest' },
        { type: 'write', path: 'package.json', content: PACKAGE_JSON_L32 },
        { type: 'write', path: 'src/js/utilidades.test.js', content: UTILIDADES_TEST_L32 },
      ],
    },
  },
  verification: [
    {
      question: "Sin proxy, fetch('/api/mensaje') en npm run dev. ¿Qué recibe tu código?",
      options: [
        'Un error de red',
        'Un 502',
        'Un 200 con el HTML de index.html, no el JSON que esperaba',
      ],
      answer: 2,
      explanation:
        'Vite no conoce /api y responde con la página principal. Es la respuesta real de Vite 8.4.1; por eso conviene comprobar el tipo de lo que llega.',
      hints: ['Mira la visual.', 'El primer caso.', 'El estado es 200, pero ¿qué contenido?'],
    },
    {
      question: '¿Funciona server.proxy en la web publicada en GitHub Pages?',
      options: [
        'Sí, Vite lo copia en dist/',
        'No: el proxy es del servidor de desarrollo, y en GitHub Pages no hay servidor de Vite',
        'Solo si se usa npm run preview',
      ],
      answer: 1,
      explanation:
        'dist/ son archivos estáticos. En producción, el código tiene que llamar a la dirección real de la API.',
      hints: ['Vuelve al paso 3.', 'server es el servidor de dev.', '¿Qué hay en dist/?'],
    },
    {
      question: "¿Por qué falla expect(formatearPrecio(49)).toBe('49,00 €')?",
      options: [
        'Porque Intl.NumberFormat pone un espacio duro (U+00A0) y la prueba tiene uno normal',
        'Porque formatearPrecio devuelve un número',
        'Porque falta el await',
      ],
      answer: 0,
      explanation:
        'toBe compara con Object.is: los dos textos tienen que ser idénticos, carácter a carácter. Se ven igual, pero no lo son.',
      hints: ['Mira la visual.', 'Compara los caracteres uno a uno.', 'Fíjate en el espacio.'],
    },
  ],
  presenter: {
    keyIdea:
      'El proxy conecta el servidor de desarrollo con una API; las pruebas comprueban tu código y, a veces, te descubren cómo funciona de verdad.',
    liveDemo:
      'Enseña los tres casos del proxy en la visual. Después escribe la prueba del precio con toBe, ejecuta npm test y deja que el grupo adivine por qué falla antes de abrir la comparación carácter a carácter.',
    commonMistake:
      'Esperar que el proxy funcione en el sitio publicado, o copiar en la prueba el texto con un espacio normal y no entender el fallo.',
    minutes: 20,
  },
  unlocks: 33,
}
