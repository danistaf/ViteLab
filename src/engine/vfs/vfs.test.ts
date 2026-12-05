import { describe, expect, it } from 'vitest'
import { diffSnapshots, fileStatuses, lineDiff } from './diff'
import {
  applyPatch,
  buildTree,
  entrySize,
  isDir,
  listDir,
  mkdir,
  move,
  normalizePath,
  readText,
  remove,
  snapshotsEqual,
  writeText,
} from './vfs'

const base = writeText(
  writeText(writeText({}, 'index.html', '<h1>Hola</h1>'), 'src/main.js', 'x'),
  'src/css/style.css',
  'a{}',
)

describe('sistema de archivos virtual', () => {
  it('normaliza rutas', () => {
    expect(normalizePath('./src//js/../main.js/')).toBe('src/main.js')
    expect(normalizePath('\\public\\logo.png')).toBe('public/logo.png')
  })

  it('lista carpetas antes que archivos y detecta carpetas implícitas', () => {
    expect(listDir(base, '').map((e) => e.name)).toEqual(['src', 'index.html'])
    expect(isDir(base, 'src/css')).toBe(true)
    expect(buildTree(base)[0]?.children?.map((c) => c.name)).toEqual(['css', 'main.js'])
  })

  it('crea carpetas vacías y las desmarca al recibir archivos', () => {
    const withPublic = mkdir(base, 'public')
    expect(isDir(withPublic, 'public')).toBe(true)
    const filled = writeText(withPublic, 'public/robots.txt', '')
    expect(filled.public).toBeUndefined()
    expect(isDir(filled, 'public')).toBe(true)
  })

  it('mueve y borra carpetas completas sin mutar el original', () => {
    const moved = move(base, 'src/css', 'src/styles')
    expect(readText(moved, 'src/styles/style.css')).toBe('a{}')
    expect(readText(base, 'src/css/style.css')).toBe('a{}')
    expect(Object.keys(remove(base, 'src'))).toEqual(['index.html'])
  })

  it('aplica parches y compara instantáneas', () => {
    const patched = applyPatch(base, {
      remove: ['src/main.js'],
      move: [['index.html', 'home.html']],
      add: { public: { kind: 'dir' } },
    })
    expect(Object.keys(patched).sort()).toEqual(['home.html', 'public', 'src/css/style.css'])
    expect(snapshotsEqual(base, { ...base })).toBe(true)
    expect(snapshotsEqual(base, patched)).toBe(false)
  })

  it('mide el tamaño en bytes UTF-8', () => {
    expect(entrySize({ kind: 'text', content: 'ñ' })).toBe(2)
    expect(entrySize({ kind: 'image', format: 'png', bytes: 1234 })).toBe(1234)
  })
})

describe('diferencias', () => {
  it('detecta archivos nuevos, borrados y modificados', () => {
    const after = writeText(remove(base, 'src/main.js'), 'index.html', '<h1>Adiós</h1>')
    const withNew = writeText(after, 'public/favicon.svg', '<svg/>')
    expect(diffSnapshots(base, withNew)).toEqual({
      added: ['public/favicon.svg'],
      removed: ['src/main.js'],
      modified: ['index.html'],
    })
  })

  it('marca carpetas nuevas y carpetas con cambios', () => {
    const after = writeText(writeText(base, 'dist/index.html', ''), 'src/css/style.css', 'b{}')
    const s = fileStatuses(base, after)
    expect(s['dist']).toBe('new')
    expect(s['dist/index.html']).toBe('new')
    expect(s['src/css/style.css']).toBe('modified')
    expect(s['src']).toBe('modified')
  })

  it('calcula diferencias línea a línea', () => {
    expect(lineDiff('a\nb\nc', 'a\nc\nd')).toEqual([
      { type: 'same', text: 'a' },
      { type: 'remove', text: 'b' },
      { type: 'same', text: 'c' },
      { type: 'add', text: 'd' },
    ])
  })
})
