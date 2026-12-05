import { describe, expect, it } from 'vitest'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import type { ProjectSnapshot } from '../types'
import { writeText } from '../vfs/vfs'
import { formatBuildOutput, formatKb, simulateBuild } from './build'
import { buildModuleGraph } from './graph'
import { contentHash } from './hash'
import { devRequests, hmrUpdate, previewRequests } from './simulator'

const template: ProjectSnapshot = Object.fromEntries(
  Object.entries(VANILLA_TEMPLATE).map(([k, v]) => [
    k,
    v.kind === 'text' ? { ...v, content: v.content.replaceAll('__NAME__', 'mi-web') } : v,
  ]),
)

describe('grafo de módulos', () => {
  it('sigue index.html → main.js → CSS, JS e imágenes', () => {
    const g = buildModuleGraph(template)
    expect(g.order).toEqual([
      'index.html',
      'src/main.js',
      'src/style.css',
      'src/assets/hero.png',
      'src/assets/javascript.svg',
      'src/assets/vite.svg',
      'src/counter.js',
    ])
    expect(g.publicRefs).toEqual(['public/favicon.svg'])
    expect(g.broken).toEqual([])
  })

  it('detecta rutas rotas', () => {
    const broken = writeText(template, 'src/main.js', "import './estilos.css'")
    expect(buildModuleGraph(broken).broken[0]).toMatchObject({ resolved: 'src/estilos.css' })
  })
})

describe('build simulado', () => {
  it('reproduce la estructura real de dist/ de la plantilla vanilla', () => {
    const b = simulateBuild(template)
    expect(b.ok).toBe(true)
    const files = Object.keys(b.dist).sort()
    expect(files).toHaveLength(7)
    expect(files).toContain('dist/favicon.svg')
    expect(files).toContain('dist/icons.svg')
    expect(files).toContain('dist/index.html')
    expect(files.some((f) => /^dist\/assets\/hero-[\w-]{8}\.png$/.test(f))).toBe(true)
    expect(files.some((f) => /^dist\/assets\/vite-[\w-]{8}\.svg$/.test(f))).toBe(true)
    // javascript.svg pesa menos de 4 KiB: se incrusta y no aparece en dist/
    expect(files.some((f) => f.includes('javascript'))).toBe(false)
    expect(files.some((f) => /^dist\/assets\/index-[\w-]{8}\.css$/.test(f))).toBe(true)
    expect(files.some((f) => /^dist\/assets\/index-[\w-]{8}\.js$/.test(f))).toBe(true)
    // Mismo número de módulos que el build real (9)
    expect(b.modules).toBe(9)
  })

  it('el index.html de dist enlaza los archivos con hash como hace Vite', () => {
    const b = simulateBuild(template)
    const html = (b.dist['dist/index.html'] as { content: string }).content
    expect(html).not.toContain('/src/main.js')
    expect(html).toMatch(
      /<script type="module" crossorigin src="\/assets\/index-[\w-]{8}\.js"><\/script>/,
    )
    expect(html).toMatch(/<link rel="stylesheet" crossorigin href="\/assets\/index-[\w-]{8}\.css">/)
  })

  it('el hash cambia si cambia el contenido y se mantiene si no', () => {
    const name = (vfs: ProjectSnapshot) =>
      Object.keys(simulateBuild(vfs).dist).find((f) => f.endsWith('.css'))
    const changed = writeText(template, 'src/style.css', 'body { color: red }')
    expect(name(template)).toBe(name({ ...template }))
    expect(name(changed)).not.toBe(name(template))
    expect(contentHash('a')).toMatch(/^[A-Za-z0-9_-]{8}$/)
  })

  it('aplica base a las rutas de dist/index.html', () => {
    const html = (
      simulateBuild(template, { base: '/mi-web/' }).dist['dist/index.html'] as {
        content: string
      }
    ).content
    expect(html).toContain('src="/mi-web/assets/index-')
    expect(html).toContain('href="/mi-web/favicon.svg"')
  })

  it('formatea el informe como vite build (kB truncados, html primero, js al final)', () => {
    expect(formatKb(8709)).toBe('8.70')
    expect(formatKb(13057)).toBe('13.05')
    const lines = formatBuildOutput(simulateBuild(template), 120)
    const files = lines.filter((l) => l.startsWith('dist/'))
    expect(files[0]).toMatch(/^dist\/index\.html +\d+\.\d\d kB │ gzip: +\d+\.\d\d kB$/)
    expect(files.at(-1)).toMatch(/^dist\/assets\/index-.+\.js/)
    expect(files.find((l) => l.includes('.png'))).not.toContain('gzip')
    expect(lines).toContain('✓ 9 modules transformed.')
  })

  it('falla con un mensaje claro si falta un import de JS', () => {
    const b = simulateBuild(writeText(template, 'src/main.js', "import './nope.js'"))
    expect(b.ok).toBe(false)
    expect(b.errors[0]).toContain('./nope.js')
  })
})

describe('dev, HMR y preview', () => {
  it('en dev el navegador pide los módulos bajo demanda', () => {
    const paths = devRequests(template).map((e) => (e as { path: string }).path)
    expect(paths.slice(0, 3)).toEqual(['index.html', 'src/main.js', 'src/style.css'])
  })

  it('CSS se actualiza en caliente; JS sin accept e index.html recargan la página', () => {
    expect(hmrUpdate(template, 'src/style.css')).toBe('css')
    expect(hmrUpdate(template, 'src/counter.js')).toBe('full-reload')
    expect(hmrUpdate(template, 'index.html')).toBe('full-reload')
    expect(hmrUpdate(template, '.gitignore')).toBe('none')
    const accepting = writeText(
      template,
      'src/counter.js',
      'export const a = 1\nif (import.meta.hot) import.meta.hot.accept(() => {})',
    )
    expect(hmrUpdate(accepting, 'src/counter.js')).toBe('js')
  })

  it('preview sirve los archivos de dist/', () => {
    const b = simulateBuild(template)
    const withDist = { ...template, ...b.dist }
    const served = previewRequests(withDist).map((e) => (e as { path: string }).path)
    expect(served[0]).toBe('dist/index.html')
    expect(served.every((p) => p.startsWith('dist/'))).toBe(true)
    expect(served.some((p) => p.endsWith('.js'))).toBe(true)
  })
})
