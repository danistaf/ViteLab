/**
 * Builds reales del proyecto final (fase 15) capturados con Vite 8.4.1 el 6 dic 2026, con base
 * '/mi-web/', vite-plugin-html-inject 1.2.0 y los plugins de imágenes de la fase 8.
 * Generado a partir de builds en una carpeta temporal; no editar a mano.
 *
 * Contacto pasa a ser una página: main.js ya no carga contacto.js con import(), y
 * pagina-contacto.js lo importa de forma estática, así que va dentro del fragmento contacto.
 */
import type { CapturedJsBuild } from './jsBuilds'
import {
  CONTACTO_JS,
  MAIN_JS_L55,
  PAGINA_CONTACTO_JS,
  SERVICIOS_PAGE_JS,
  UTILIDADES_JS,
} from './courseJs'

const CHUNKS = {
  index:
    'import{n as e,t}from"./__CHUNK_utilidades__";var n=`__ASSET:src/assets/images/portada.jpg__`,r=`__ASSET:src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset__`;document.querySelector(`#app`).innerHTML=`\n  <picture>\n    <source srcset="${r}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${n}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${e(`visitante`)}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`,document.querySelector(`.pie`).textContent=`© ${t()} Mi web · production`;',
  servicios:
    'import{t as e}from"./__CHUNK_utilidades__";document.querySelector(`.pie`).textContent=`© ${e()} Mi web`;',
  contacto:
    'import{t as e}from"./__CHUNK_utilidades__";function t(e){e.innerHTML=`\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `}t(document.querySelector(`#app`)),document.querySelector(`.pie`).textContent=`© ${e()} Mi web`;',
  utilidades:
    '(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return`Hola, ${e}`}function t(){return new Date().getFullYear()}export{e as n,t};',
}

export const FINAL_JS_BUILDS: CapturedJsBuild[] = [
  {
    // Inicio de la lección 55: dos páginas, sin contacto.html todavía
    sources: {
      'src/js/main.js': MAIN_JS_L55,
      'src/js/utilidades.js': UTILIDADES_JS,
      'src/js/servicios.js': SERVICIOS_PAGE_JS,
    },
    base: '/mi-web/',
    chunks: [
      { name: 'index', content: CHUNKS.index },
      { name: 'servicios', content: CHUNKS.servicios },
      { name: 'utilidades', content: CHUNKS.utilidades },
    ],
    modules: 10,
  },
  {
    sources: {
      'src/js/main.js': MAIN_JS_L55,
      'src/js/utilidades.js': UTILIDADES_JS,
      'src/js/servicios.js': SERVICIOS_PAGE_JS,
      'src/js/pagina-contacto.js': PAGINA_CONTACTO_JS,
      'src/js/contacto.js': CONTACTO_JS,
    },
    base: '/mi-web/',
    chunks: [
      { name: 'index', content: CHUNKS.index },
      { name: 'servicios', content: CHUNKS.servicios },
      { name: 'contacto', content: CHUNKS.contacto },
      { name: 'utilidades', content: CHUNKS.utilidades },
    ],
    modules: 13,
  },
]
