/**
 * Builds reales del JS de las fases 13 y 14 (Vite 8.4.1, 7 dic 2026, base '/mi-web/'), con los
 * archivos del curso del final de la lección 50 y tres versiones de main.js. Generado por
 * scratch cap14/js14.mjs; no editar a mano.
 */
import type { CapturedJsBuild } from './jsBuilds'

const shared = {
  'src/js/utilidades.js':
    "// Funciones reutilizables del proyecto\n\n/** Saludo para la portada */\nexport function saludar(nombre) {\n  return `Hola, ${nombre}`\n}\n\n/** Año actual, para el pie de página */\nexport function anioActual() {\n  return new Date().getFullYear()\n}\n\n/** Precio con formato español: 49 → «49,00 €» */\nexport function formatearPrecio(euros) {\n  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(euros)\n}\n",
  'src/js/contacto.js':
    '// Formulario de contacto: se descarga solo cuando hace falta\nexport function mostrarContacto(contenedor) {\n  contenedor.innerHTML = `\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `\n}\n',
  'src/js/servicios.js':
    "import '../css/style.css'\nimport { anioActual } from './utilidades.js'\n\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web`\n",
}

export const PERF_JS_BUILDS: CapturedJsBuild[] = [
  {
    // main.js L46
    sources: {
      ...shared,
      'src/js/main.js':
        "import '../css/style.css'\nimport { saludar, anioActual } from './utilidades.js'\nimport portada from '../assets/images/portada.jpg'\nimport portadaWebp from '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n",
    },
    base: '/mi-web/',
    chunks: [
      {
        name: 'index',
        content:
          'import{n as e,t}from"./__CHUNK_utilidades__";var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`,i=`modulepreload`,a=function(e){return`/mi-web/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web · production`,document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await u(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      {
        name: 'servicios',
        content:
          'import{t as e}from"./__CHUNK_utilidades__";document.querySelector(`.pie`).textContent=`© ${e()} Mi web`;',
      },
      {
        name: 'utilidades',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}export{e as n,t};',
      },
      {
        name: 'contacto',
        content:
          'function e(e){e.innerHTML=`\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `}export{e as mostrarContacto};',
      },
    ],
    modules: 12,
  },
  {
    // main.js L54_START
    sources: {
      ...shared,
      'src/js/main.js':
        "import '../css/style.css'\nimport { saludar, anioActual } from './utilidades.js'\nimport portada from '../assets/images/portada.jpg'\nimport portadaWebp from '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n",
    },
    base: '/mi-web/',
    chunks: [
      {
        name: 'index',
        content:
          'import{n as e,t}from"./__CHUNK_utilidades__";var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`,i=`modulepreload`,a=function(e){return`/mi-web/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web · production`,document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await u(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      {
        name: 'servicios',
        content:
          'import{t as e}from"./__CHUNK_utilidades__";document.querySelector(`.pie`).textContent=`© ${e()} Mi web`;',
      },
      {
        name: 'utilidades',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}export{e as n,t};',
      },
      {
        name: 'contacto',
        content:
          'function e(e){e.innerHTML=`\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `}export{e as mostrarContacto};',
      },
    ],
    modules: 12,
  },
  {
    // main.js L54
    sources: {
      ...shared,
      'src/js/main.js':
        'import \'../css/style.css\'\nimport { saludar, anioActual } from \'./utilidades.js\'\nimport portada from \'../assets/images/portada.jpg\'\nimport portadaWebp from \'../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset\'\n\ndocument.querySelector(\'#app\').innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" fetchpriority="high" />\n  </picture>\n  <h2>${saludar(\'visitante\')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(\'.pie\').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log(\'Estás en desarrollo:\', import.meta.url)\n}\n\ndocument.querySelector(\'a[href="#contacto"]\').addEventListener(\'click\', async () => {\n  const { mostrarContacto } = await import(\'./contacto.js\')\n  mostrarContacto(document.querySelector(\'#app\'))\n})\n',
    },
    base: '/mi-web/',
    chunks: [
      {
        name: 'index',
        content:
          'import{n as e,t}from"./__CHUNK_utilidades__";var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`,i=`modulepreload`,a=function(e){return`/mi-web/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" fetchpriority="high" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web · production`,document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await u(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      {
        name: 'servicios',
        content:
          'import{t as e}from"./__CHUNK_utilidades__";document.querySelector(`.pie`).textContent=`© ${e()} Mi web`;',
      },
      {
        name: 'utilidades',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}export{e as n,t};',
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
