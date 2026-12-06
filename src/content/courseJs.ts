/**
 * Código JavaScript del proyecto del curso en la fase 7 (lecciones 20 a 23).
 * Las salidas de build de este código se capturaron con Vite 8.4.1 real (src/content/jsBuilds.ts).
 * Sin imports, para que lo puedan usar tanto las lecciones como el motor.
 */

/** src/js/utilidades.js (lección 20) */
export const UTILIDADES_JS = "// Funciones reutilizables del proyecto\n\n/** Saludo para la portada */\nexport function saludar(nombre) {\n  return `Hola, ${nombre}`\n}\n\n/** Año actual, para el pie de página */\nexport function anioActual() {\n  return new Date().getFullYear()\n}\n\n/** Precio con formato español: 49 → «49,00 €» */\nexport function formatearPrecio(euros) {\n  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(euros)\n}\n"

/** src/js/main.js al terminar la lección 20: importa dos funciones y usa import.meta.env */
export const MAIN_JS_L20 = "import '../css/style.css'\nimport { saludar, anioActual } from './utilidades.js'\n\ndocument.querySelector('#app').innerHTML = `\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n"

/** src/js/main.js de la lección 22: importa las tres funciones y usa solo dos */
export const MAIN_JS_L22 = "import '../css/style.css'\nimport { saludar, anioActual, formatearPrecio } from './utilidades.js'\n\ndocument.querySelector('#app').innerHTML = `\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n"

/** src/js/contacto.js (lección 23) */
export const CONTACTO_JS = "// Formulario de contacto: se descarga solo cuando hace falta\nexport function mostrarContacto(contenedor) {\n  contenedor.innerHTML = `\n    <h2>Contacto</h2>\n    <form class=\"contacto\">\n      <label>Tu correo <input type=\"email\" required /></label>\n      <button type=\"submit\">Enviar</button>\n    </form>\n  `\n}\n"

/** src/js/main.js al empezar la lección 23: contacto.js se importa de forma estática */
export const MAIN_JS_L23_STATIC = "import '../css/style.css'\nimport { saludar, anioActual, formatearPrecio } from './utilidades.js'\nimport { mostrarContacto } from './contacto.js'\n\ndocument.querySelector('#app').innerHTML = `\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', () => {\n  mostrarContacto(document.querySelector('#app'))\n})\n"

/** src/js/main.js al terminar la lección 23: contacto.js se carga con import() al pulsar */
export const MAIN_JS_L23_DYNAMIC = "import '../css/style.css'\nimport { saludar, anioActual, formatearPrecio } from './utilidades.js'\n\ndocument.querySelector('#app').innerHTML = `\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

/** main.js del laboratorio de tree shaking (lección 22) para una combinación de funciones usadas */
export const LAB_FUNCTIONS = ['saludar', 'anioActual', 'formatearPrecio'] as const
export function labMainJs(mask: number): string {
  const calls = ["saludar('visitante')", 'anioActual()', 'formatearPrecio(49)']
  const lines = calls.filter((_, i) => mask & (1 << i)).map((c) => `console.log(${c})`)
  return `import { saludar, anioActual, formatearPrecio } from './utilidades.js'

${lines.join('\n')}
`
}
