/**
 * La simulación de CSS frente a salidas REALES capturadas el 5 dic 2026
 * (Vite 8.4.1 con Lightning CSS 1.33.0, Autoprefixer 10.7.1 y sass-embedded 1.108.2).
 */
import { describe, expect, it } from 'vitest'
import { writeText } from '../vfs/vfs'
import { autoprefix, flattenNesting, lightningMinify, parseCss, serializeCss } from './css'
import { cssConfig, processCssModule } from './pipeline'
import { queryRules } from './prefixData'
import { compileSass } from './sass'

const PRUEBA = `.menu {
  position: sticky;
  top: 0;
  backdrop-filter: blur(8px);
  user-select: none;
}

.titulo {
  background-clip: text;
  color: transparent;
}

.boton {
  appearance: none;
}

.texto {
  hyphens: auto;
  text-size-adjust: 100%;
}

.caja {
  mask-image: linear-gradient(#000, transparent);
}

.tarjeta {
  color: oklch(55% 0.2 290);
  &:hover {
    color: #5b3cc4;
  }
  .titulo {
    margin: 0;
  }
}

.rejilla {
  display: flex;
}

@supports (display: grid) {
  .rejilla {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  }
}
`

/** vite build con la configuración por defecto (con o sin Autoprefixer: la salida es la misma) */
const REAL_BASELINE =
  '.menu{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);-webkit-user-select:none;user-select:none;position:sticky;top:0}.titulo{color:#0000;-webkit-background-clip:text;background-clip:text}.boton{appearance:none}.texto{-webkit-hyphens:auto;hyphens:auto;-webkit-text-size-adjust:100%;-moz-text-size-adjust:100%;text-size-adjust:100%}.caja{-webkit-mask-image:linear-gradient(#000,#0000);mask-image:linear-gradient(#000,#0000)}.tarjeta{color:oklch(55% .2 290)}.tarjeta:hover{color:#5b3cc4}.tarjeta .titulo{margin:0}.rejilla{display:flex}@supports (display:grid){.rejilla{grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));display:grid}}'

/** vite build con build.cssTarget: ['chrome120', 'safari18'] */
const REAL_MODERN =
  '.menu{backdrop-filter:blur(8px);-webkit-user-select:none;user-select:none;position:sticky;top:0}.titulo{color:#0000;background-clip:text}.boton{appearance:none}.texto{hyphens:auto;text-size-adjust:100%}.caja{mask-image:linear-gradient(#000,#0000)}.tarjeta{color:oklch(55% .2 290);&:hover{color:#5b3cc4}& .titulo{margin:0}}.rejilla{display:flex}@supports (display:grid){.rejilla{grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));display:grid}}'

const COURSE = `:root {
  --color-texto: #1d1b3a;
  --color-acento: #c2410c;
  --fondo: #f7f6fb;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--color-texto);
  background: var(--fondo);
}

.cabecera {
  padding: 2rem 1.5rem;
  color: #fff;
  background: var(--color-acento);
}

.cabecera h1 {
  margin: 0;
}

.logo {
  display: block;
  margin-bottom: 0.5rem;
}

main {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
}

.pie {
  padding: 1rem;
  text-align: center;
  color: #fff;
  background: var(--color-texto);
}
`
const REAL_COURSE =
  ':root{--color-texto:#1d1b3a;--color-acento:#c2410c;--fondo:#f7f6fb}*{box-sizing:border-box}body{color:var(--color-texto);background:var(--fondo);margin:0;font-family:system-ui,sans-serif;line-height:1.5}.cabecera{color:#fff;background:var(--color-acento);padding:2rem 1.5rem}.cabecera h1{margin:0}.logo{margin-bottom:.5rem;display:block}main{max-width:48rem;margin:0 auto;padding:1.5rem}.pie{text-align:center;color:#fff;background:var(--color-texto);padding:1rem}'

/** Servidor de desarrollo con Autoprefixer y Browserslist por defecto (primeras reglas) */
const REAL_DEV_DEFAULTS = `.menu {
  position: sticky;
  top: 0;
  backdrop-filter: blur(8px);
  -webkit-user-select: none;
     -moz-user-select: none;
          user-select: none;
}

.titulo {
  -webkit-background-clip: text;
          background-clip: text;
  color: transparent;
}

.boton {
  -webkit-appearance: none;
     -moz-appearance: none;
          appearance: none;
}

.texto {
  hyphens: auto;
  -webkit-text-size-adjust: 100%;
     -moz-text-size-adjust: 100%;
          text-size-adjust: 100%;
}

.caja {
  -webkit-mask-image: linear-gradient(#000, transparent);
          mask-image: linear-gradient(#000, transparent);
}
`

const SCSS = `$acento: #5b3cc4;
$radio: 0.5rem;

@mixin tarjeta($fondo) {
  padding: 1rem;
  border-radius: $radio;
  background: $fondo;
}

.servicio {
  @include tarjeta(#fff);

  h2 {
    color: $acento;
  }

  &:hover {
    background: rgba($acento, 0.1);
  }
}
`
const REAL_SASS_DEV = `.servicio {
  padding: 1rem;
  border-radius: 0.5rem;
  background: #fff;
}
.servicio h2 {
  color: #5b3cc4;
}
.servicio:hover {
  background: rgba(91, 60, 196, 0.1);
}
`
const REAL_SASS_BUILD =
  '.servicio{background:#fff;border-radius:.5rem;padding:1rem}.servicio h2{color:#5b3cc4}.servicio:hover{background:#5b3cc41a}'

describe('minificación (Lightning CSS)', () => {
  it('coincide con el build real para el objetivo por defecto', () => {
    expect(lightningMinify(PRUEBA)).toBe(REAL_BASELINE)
  })
  it('coincide con el build real con un cssTarget moderno (mantiene el anidamiento)', () => {
    expect(lightningMinify(PRUEBA, 'modern')).toBe(REAL_MODERN)
  })
  it('coincide con el build real de la hoja del curso', () => {
    expect(lightningMinify(COURSE)).toBe(REAL_COURSE)
  })
  it('ajusta @supports, quita el respaldo innecesario y acorta rgb()', () => {
    const moderno = `.menu {
  background: var(--color-acento);
  backdrop-filter: blur(8px);
}

@supports (backdrop-filter: blur(8px)) {
  .menu {
    background: rgb(255 255 255 / 0.15);
  }
}

h1 {
  color: #fff;
  color: oklch(98% 0.01 290);
  text-wrap: balance;
}

.servicios {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.servicio:has(img) {
  padding-top: 0;
}
`
    expect(lightningMinify(moderno)).toBe(
      '.menu{background:var(--color-acento);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}@supports ((-webkit-backdrop-filter:blur(8px)) or (backdrop-filter:blur(8px))){.menu{background:#ffffff26}}h1{color:oklch(98% .01 290);text-wrap:balance}.servicios{grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:1rem;display:grid}.servicio:has(img){padding-top:0}',
    )
  })

  it('quita los prefijos que añade Autoprefixer si el objetivo no los necesita', () => {
    expect(lightningMinify(autoprefix(PRUEBA, 'defaults'))).toBe(REAL_BASELINE)
  })
})

describe('Autoprefixer', () => {
  it('coincide con la salida real del servidor de desarrollo (defaults)', () => {
    expect(autoprefix(PRUEBA, 'defaults').startsWith(REAL_DEV_DEFAULTS)).toBe(true)
  })
  it('en una línea añade los prefijos sin alinear', () => {
    expect(autoprefix('.boton { appearance: none; }', 'defaults')).toBe(
      '.boton { -webkit-appearance: none; -moz-appearance: none; appearance: none; }',
    )
  })
  it('ie 11 usa -ms- y last 2 versions, la sintaxis antigua de flexbox', () => {
    expect(autoprefix('a {\n  user-select: none;\n}', 'ie 11')).toBe(
      'a {\n  -ms-user-select: none;\n      user-select: none;\n}',
    )
    expect(autoprefix('a {\n  display: flex;\n}', 'last 2 versions')).toContain(
      'display: -webkit-box;\n  display: -ms-flexbox;\n  display: flex;',
    )
    expect(autoprefix(PRUEBA, 'chrome >= 120')).toBe(PRUEBA)
  })
})

describe('Sass', () => {
  it('coincide con la salida real en desarrollo y en el build', () => {
    expect(compileSass(SCSS)).toBe(REAL_SASS_DEV)
    expect(lightningMinify(compileSass(SCSS))).toBe(REAL_SASS_BUILD)
  })
  it('avisa de una variable sin definir', () => {
    expect(() => compileSass('a { color: $nada; }')).toThrow(/Undefined variable/)
  })
})

describe('anidamiento', () => {
  it('deshace el anidamiento con & y listas de selectores', () => {
    const flat = flattenNesting(
      parseCss('.a, .b { color: red; &:hover { color: blue } .c { margin: 0 } }'),
    )
    expect(serializeCss(flat)).toBe(
      '.a, .b {\n  color: red;\n}\n\n.a:hover, .b:hover {\n  color: blue;\n}\n\n.a .c, .b .c {\n  margin: 0;\n}',
    )
  })
})

describe('configuración del proyecto', () => {
  const base = writeText({}, 'src/style.css', 'a {\n  user-select: none;\n}\n')
  const withConfig = writeText(
    base,
    'postcss.config.js',
    "import autoprefixer from 'autoprefixer'\n\nexport default {\n  plugins: [autoprefixer],\n}\n",
  )

  it('sin postcss.config no hay prefijos', () => {
    expect(processCssModule(base, 'src/style.css').css).toBe('a {\n  user-select: none;\n}\n')
  })

  it('Autoprefixer configurado pero sin instalar da el error real de Vite', () => {
    expect(processCssModule(withConfig, 'src/style.css').error).toMatch(
      /Failed to load PostCSS config: Cannot find package 'autoprefixer'/,
    )
  })

  it('lee la consulta de Browserslist de package.json', () => {
    let vfs = writeText(withConfig, 'node_modules/autoprefixer/package.json', '{}')
    vfs = writeText(vfs, 'package.json', '{ "name": "mi-web", "browserslist": ["IE 11"] }')
    expect(cssConfig(vfs).query).toBe('ie 11')
    expect(processCssModule(vfs, 'src/style.css').css).toContain('-ms-user-select')
    vfs = writeText(vfs, 'package.json', '{ "name": "mi-web", "browserslist": "safari>=15" }')
    expect(cssConfig(vfs).query).toBe('safari >= 15')
  })

  it('build.cssTarget moderno y cssMinify: false', () => {
    const vfs = writeText(
      {},
      'vite.config.js',
      "export default { build: { cssTarget: ['chrome120', 'safari18'], cssMinify: false } }",
    )
    expect(cssConfig(vfs).cssTarget).toBe('modern')
    expect(cssConfig(vfs).cssMinify).toBe(false)
    expect(cssConfig({}).cssTarget).toBe('baseline')
  })

  it('un .scss sin Sass instalado da el error real de Vite', () => {
    const vfs = writeText({}, 'src/css/style.scss', '$a: red;')
    expect(processCssModule(vfs, 'src/css/style.scss').error).toContain(
      'Preprocessor dependency "sass-embedded" not found. Did you install it? Try `npm install -D sass-embedded`.',
    )
  })
})

describe('consultas combinadas de Browserslist (salida real de Autoprefixer)', () => {
  const css = `.menu {
  backdrop-filter: blur(8px);
  user-select: none;
}
.boton { appearance: none; }
.texto { hyphens: auto; text-size-adjust: 100%; }
`
  it('defaults, safari >= 15', () => {
    expect(autoprefix(css, queryRules('defaults, safari >= 15')!)).toBe(`.menu {
  -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
  -webkit-user-select: none;
     -moz-user-select: none;
          user-select: none;
}
.boton { -webkit-appearance: none; -moz-appearance: none; appearance: none; }
.texto { -webkit-hyphens: auto; hyphens: auto; -webkit-text-size-adjust: 100%; -moz-text-size-adjust: 100%; text-size-adjust: 100%; }
`)
  })
  it('> 1%, ie 11', () => {
    expect(autoprefix(css, queryRules('> 1%, ie 11')!)).toBe(`.menu {
  backdrop-filter: blur(8px);
  -webkit-user-select: none;
      -ms-user-select: none;
          user-select: none;
}
.boton { appearance: none; }
.texto { -ms-hyphens: auto; hyphens: auto; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
`)
  })
})
