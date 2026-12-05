import { beforeEach, describe, expect, it } from 'vitest'
import { useProjectStore } from './project'

const store = () => useProjectStore.getState()

describe('operaciones de archivos del panel Proyecto', () => {
  beforeEach(() => {
    store().load({
      'index.html': { kind: 'text', content: '' },
      'src/main.js': { kind: 'text', content: 'x' },
      'node_modules/vite': { kind: 'dir' },
    })
  })

  it('crea archivos y carpetas y los selecciona', () => {
    expect(store().createFile('src/js/menu.js')).toBeNull()
    expect(store().vfs['src/js/menu.js']).toEqual({ kind: 'text', content: '' })
    expect(store().selected).toBe('src/js/menu.js')
    expect(store().createDir('src/assets/images')).toBeNull()
    expect(store().vfs['src/assets/images']).toEqual({ kind: 'dir' })
  })

  it('rechaza rutas vacías, repetidas o en carpetas generadas', () => {
    expect(store().createFile('  ')).toMatch(/Escribe una ruta/)
    expect(store().createFile('index.html')).toMatch(/Ya existe/)
    expect(store().createDir('node_modules/otra')).toMatch(/no se editan a mano/)
  })

  it('mueve archivos y carpetas (las carpetas de destino se crean solas)', () => {
    expect(store().movePath('src/main.js', 'src/js/main.js')).toBeNull()
    expect(store().vfs['src/js/main.js']).toEqual({ kind: 'text', content: 'x' })
    expect(store().vfs['src/main.js']).toBeUndefined()
    expect(store().movePath('src', 'src/dentro')).toMatch(/dentro de sí misma/)
    expect(store().movePath('node_modules', 'deps')).toMatch(/herramienta/)
  })

  it('borra y reinicia la lección', () => {
    store().removePath('src')
    expect(Object.keys(store().vfs)).toEqual(['index.html', 'node_modules/vite'])
    store().reset()
    expect(store().vfs['src/main.js']).toBeDefined()
  })
})
