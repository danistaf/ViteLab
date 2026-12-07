/**
 * Builds reales de la fase 9 (variables de entorno y modos) capturados con Vite 8.4.1 el
 * 6 dic 2026, con base '/mi-web/' y los plugins de imágenes de la fase 8.
 * Generado a partir de builds en una carpeta temporal; no editar a mano.
 *
 * El valor de import.meta.env.VITE_NOMBRE_WEB y de MODE queda escrito en el JS: por eso cada
 * captura indica el modo y las variables VITE_ con las que se hizo.
 */
import type { CapturedJsBuild } from './jsBuilds'
import { CONTACTO_JS, UTILIDADES_JS } from './courseJs'
import { MAIN_JS_L30 } from './configFiles'

const sources = {
  'src/js/main.js': MAIN_JS_L30,
  'src/js/utilidades.js': UTILIDADES_JS,
  'src/js/contacto.js': CONTACTO_JS,
}

const CONTACTO_CHUNK =
  'function e(e){e.innerHTML=`\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `}export{e as mostrarContacto};'

export const CONFIG_JS_BUILDS: CapturedJsBuild[] = [
  {
    // vite build: modo production, .env y .env.production
    sources,
    base: '/mi-web/',
    mode: 'production',
    env: { VITE_NOMBRE_WEB: 'Mi web en producción' },
    chunks: [
      {
        name: 'index',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`,i=`modulepreload`,a=function(e){return`/mi-web/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web en producción · production`,console.log(`Clave:`,void 0),document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await u(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      { name: 'contacto', content: CONTACTO_CHUNK },
    ],
    modules: 10,
  },
  {
    // vite build --mode staging: .env y .env.staging
    sources,
    base: '/mi-web/',
    mode: 'staging',
    env: { VITE_NOMBRE_WEB: 'Mi web (pruebas)' },
    chunks: [
      {
        name: 'index',
        content:
          '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`,i=`modulepreload`,a=function(e){return`/mi-web/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web (pruebas) · staging`,console.log(`Clave:`,void 0),document.querySelector(`a[href="#contacto"]`).addEventListener(`click`,async()=>{let{mostrarContacto:e}=await u(async()=>{let{mostrarContacto:e}=await import(`./__CHUNK_contacto__`);return{mostrarContacto:e}},[]);e(document.querySelector(`#app`))});',
      },
      { name: 'contacto', content: CONTACTO_CHUNK },
    ],
    modules: 10,
  },
]
