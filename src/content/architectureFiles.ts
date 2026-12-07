/**
 * Fase 11 (arquitectura). Archivos idénticos a los del build real capturado con Vite 8.4.1
 * (7 dic 2026, base '/mi-web/', modo production) a partir del final de la lección 36.
 * Generado; no editar a mano.
 */
import type { CapturedJsBuild } from './jsBuilds'
import { CONTACTO_JS, UTILIDADES_JS } from './courseJs'

export const MAIN_JS_L37 =
  "// Punto de entrada: carga los estilos y monta cada parte de la página\nimport '@/css/style.css'\nimport { mostrarPortada } from '@/js/secciones/portada.js'\nimport { mostrarPie } from '@/js/secciones/pie.js'\n\nmostrarPortada(document.querySelector('#app'))\nmostrarPie(document.querySelector('.pie'))\n\n// Sin el prefijo VITE_, Vite no la expone: vale undefined\nconsole.log('Clave:', import.meta.env.CLAVE_SECRETA)\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\n// El formulario de contacto se descarga solo cuando hace falta\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('@/js/secciones/contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

export const PORTADA_JS_L37 =
  '// Portada: la foto y el saludo\nimport { saludar } from \'@/js/utilidades.js\'\nimport portada from \'@/assets/images/portada.jpg\'\nimport portadaWebp from \'@/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset\'\n\nexport function mostrarPortada(contenedor) {\n  contenedor.innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${saludar(\'visitante\')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n}\n'

export const PIE_JS_L37 =
  '// Pie de página: año, nombre de la web y modo\nimport { anioActual } from \'@/js/utilidades.js\'\n\nexport function mostrarPie(pie) {\n  // Vite sustituye import.meta.env.MODE por "development" o "production"\n  pie.textContent = `© ${anioActual()} ${import.meta.env.VITE_NOMBRE_WEB} · ${import.meta.env.MODE}`\n}\n'

/** Lección 38: main.js importa el pie con el nombre que le puso un compañero */
export const MAIN_JS_L38_START =
  "// Punto de entrada: carga los estilos y monta cada parte de la página\nimport '@/css/style.css'\nimport { mostrarPortada } from '@/js/secciones/portada.js'\nimport { mostrarPie } from '@/js/secciones/PieDePagina.js'\n\nmostrarPortada(document.querySelector('#app'))\nmostrarPie(document.querySelector('.pie'))\n\n// Sin el prefijo VITE_, Vite no la expone: vale undefined\nconsole.log('Clave:', import.meta.env.CLAVE_SECRETA)\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\n// El formulario de contacto se descarga solo cuando hace falta\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('@/js/secciones/contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

export const ARCHITECTURE_JS_BUILDS: CapturedJsBuild[] = [
  {
    // main.js reparte el trabajo en src/js/secciones/
    sources: {
      'src/js/main.js': MAIN_JS_L37,
      'src/js/secciones/portada.js': PORTADA_JS_L37,
      'src/js/secciones/pie.js': PIE_JS_L37,
      'src/js/utilidades.js': UTILIDADES_JS,
      'src/js/secciones/contacto.js': CONTACTO_JS,
    },
    base: '/mi-web/',
    mode: 'production',
    env: { VITE_NOMBRE_WEB: 'Mi web en producción' },
    chunks: [
      {
        name: 'index',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`;function i(t){t.innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`}function a(e){e.textContent=`© ${t()} Mi web en producción · production`}var o=`modulepreload`,s=function(e){return`/mi-web/`+e},c={},l={},u=function(e){return e.pathname.endsWith(`.css`)},d=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},f=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=s(t,n);let r=p(t),i=u(r);return d(c,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?l[r.href]:void 0;if(!n&&t.has(r.href))return;let s=document.createElement(`link`);if(s.rel=i?`stylesheet`:o,i||(s.as=`script`),s.crossOrigin=``,s.href=r.href,a&&s.setAttribute(`nonce`,a),n&&delete l[r.href],n?.isConnected?n.replaceWith(s):document.head.appendChild(s),i)return new Promise((e,t)=>{let n=i=>{s.removeEventListener(`load`,n),s.removeEventListener(`error`,n),i.type===`error`?(l[r.href]=s,t(Error(`Unable to preload CSS for ${r}`))):e(i)};s.addEventListener(`load`,n),s.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};i(document.querySelector(`#app`)),a(document.querySelector(`.pie`)),console.log(`Clave:`,void 0),document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await f(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      {
        name: 'contacto',
        content:
          'function e(e){e.innerHTML=`\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `}export{e as mostrarContacto};',
      },
    ],
    modules: 12,
  },
]
