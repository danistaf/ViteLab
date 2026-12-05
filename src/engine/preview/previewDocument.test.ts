import { describe, expect, it } from 'vitest'
import { writeText } from '../vfs/vfs'
import { previewDocument } from './previewDocument'

const project = writeText(
  writeText(
    writeText(
      writeText(
        {},
        'index.html',
        '<html><head><link rel="stylesheet" href="/src/css/style.css"></head><body><img src="/src/assets/images/logo.png"><script type="module" src="/src/js/main.js"></script></body></html>',
      ),
      'src/css/style.css',
      'h1 { color: red }',
    ),
    'src/js/main.js',
    "import './util.js'\nimport logo from '../assets/images/logo.png'\nconsole.log(logo)",
  ),
  'src/js/util.js',
  'export const x = 1',
)
const withImage = {
  ...project,
  'src/assets/images/logo.png': { kind: 'image' as const, format: 'png' as const, bytes: 5000 },
}

describe('documento de la vista previa', () => {
  it('incrusta el CSS y sustituye imágenes por marcadores', () => {
    const { html, notes } = previewDocument(withImage, 'dev')
    expect(html).toContain('h1 { color: red }</style>')
    expect(html).toContain('src="data:image/svg+xml')
    expect(notes).toEqual([])
  })

  it('convierte los módulos JS en URLs data: encadenadas', () => {
    const { html } = previewDocument(withImage, 'dev')
    const src = /<script type="module" src="([^"]+)"/.exec(html)?.[1] ?? ''
    expect(src.startsWith('data:text/javascript')).toBe(true)
    const code = decodeURIComponent(src.split(',').slice(1).join(','))
    expect(code).toContain("import 'data:text/javascript")
    expect(code).toContain('const logo = "data:image/svg+xml')
  })

  it('avisa de rutas rotas', () => {
    const { notes } = previewDocument(project, 'dev')
    expect(notes[0]).toContain('logo.png')
  })
})
