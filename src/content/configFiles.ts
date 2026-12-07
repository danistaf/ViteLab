/**
 * Archivos de la fase 9, idénticos a los de los builds y pruebas reales capturados.
 * Generado a partir de los estados usados en la captura; no editar a mano.
 */
export const VITE_CONFIG_L28 =
  "import { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  server: {\n    port: 3000,\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const VITE_CONFIG_L28_OUTDIR =
  "import { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  build: {\n    outDir: 'docs',\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const VITE_CONFIG_L28_NOMINIFY =
  "import { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  build: {\n    minify: false,\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const VITE_CONFIG_L29 =
  "import { fileURLToPath, URL } from 'node:url'\nimport { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  resolve: {\n    alias: {\n      '@': fileURLToPath(new URL('./src', import.meta.url)),\n    },\n  },\n  server: {\n    port: 3000,\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const MAIN_JS_L29 =
  "import '@/css/style.css'\nimport { saludar, anioActual, formatearPrecio } from '@/js/utilidades.js'\nimport portada from '@/assets/images/portada.jpg'\nimport portadaWebp from '@/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('@/js/contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

export const ENV_L30 =
  '# Variables del proyecto. Solo las que empiezan por VITE_ llegan al navegador.\nVITE_NOMBRE_WEB=Mi web\nCLAVE_SECRETA=no-la-publiques\n'

export const ENV_PRODUCTION_L30 = 'VITE_NOMBRE_WEB=Mi web en producción\n'

export const MAIN_JS_L30 =
  "import '@/css/style.css'\nimport { saludar, anioActual, formatearPrecio } from '@/js/utilidades.js'\nimport portada from '@/assets/images/portada.jpg'\nimport portadaWebp from '@/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} ${import.meta.env.VITE_NOMBRE_WEB} · ${import.meta.env.MODE}`\n\n// Sin el prefijo VITE_, Vite no la expone: vale undefined\nconsole.log('Clave:', import.meta.env.CLAVE_SECRETA)\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('@/js/contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

export const VITE_CONFIG_L31 =
  "import { fileURLToPath, URL } from 'node:url'\nimport { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig(({ command }) => ({\n  // En desarrollo, la web en la raíz; al construir, en /mi-web/ para GitHub Pages\n  base: command === 'build' ? '/mi-web/' : '/',\n  resolve: {\n    alias: {\n      '@': fileURLToPath(new URL('./src', import.meta.url)),\n    },\n  },\n  server: {\n    port: 3000,\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n}))\n"

export const ENV_STAGING_L31 = 'VITE_NOMBRE_WEB=Mi web (pruebas)\n'

export const VITE_CONFIG_L32 =
  "import { fileURLToPath, URL } from 'node:url'\nimport { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig(({ command }) => ({\n  // En desarrollo, la web en la raíz; al construir, en /mi-web/ para GitHub Pages\n  base: command === 'build' ? '/mi-web/' : '/',\n  resolve: {\n    alias: {\n      '@': fileURLToPath(new URL('./src', import.meta.url)),\n    },\n  },\n  server: {\n    port: 3000,\n    proxy: {\n      '/api': 'http://localhost:3001',\n    },\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n}))\n"

export const UTILIDADES_TEST =
  "import { describe, expect, it } from 'vitest'\nimport { formatearPrecio, saludar } from './utilidades.js'\n\ndescribe('utilidades', () => {\n  it('saluda por el nombre', () => {\n    expect(saludar('Ana')).toBe('Hola, Ana')\n  })\n\n  it('formatea el precio en euros', () => {\n    expect(formatearPrecio(49)).toBe('49,00 €')\n  })\n})\n"
