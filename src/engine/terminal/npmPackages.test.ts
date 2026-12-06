import { describe, expect, it } from 'vitest'
import { NPM_INSTALL_OUTPUT } from '../../content/realOutputs'
import { isDir, readText } from '../vfs/vfs'
import { runCommand, sessionFor, type CommandContext, type CommandResult } from './terminal'

const empty: CommandContext = { vfs: {}, session: sessionFor({}) }
function run(ctx: CommandContext, ...inputs: string[]): CommandResult {
  let r = runCommand(inputs[0]!, ctx)
  for (const input of inputs.slice(1)) r = runCommand(input, r)
  return r
}
const text = (r: CommandResult) => r.lines.map((l) => l.text).join('\n')
const installed = run(
  empty,
  'npm create vite@latest mi-web -- --template vanilla',
  'cd mi-web',
  'npm install',
)

describe('npm install de paquetes (salidas reales)', () => {
  it('npm install sigue dando la salida capturada en la lección 3', () => {
    expect(text(installed)).toBe(['', ...NPM_INSTALL_OUTPUT].join('\n'))
  })

  it('npm install -D autoprefixer y después sass-embedded', () => {
    const a = runCommand('npm install -D autoprefixer', installed)
    expect(text(a)).toContain('added 10 packages, and audited 27 packages in 4s')
    expect(text(a)).toContain('13 packages are looking for funding')
    expect(readText(a.vfs, 'package.json')).toContain(
      '"devDependencies": {\n    "autoprefixer": "^10.7.1",\n    "vite": "^8.4.0"\n  }',
    )
    expect(isDir(a.vfs, 'node_modules/autoprefixer')).toBe(true)
    const s = runCommand('npm i -D sass-embedded', a)
    expect(text(s)).toContain('added 19 packages, and audited 46 packages in 8s')
    expect(text(s)).toContain('15 packages are looking for funding')
    expect(isDir(s.vfs, 'node_modules/sass-embedded')).toBe(true)
  })

  it('las herramientas de imágenes: el trío junto y después vite-imagetools', () => {
    const a = run(
      installed,
      'npm install -D autoprefixer',
      'npm install -D vite-plugin-image-optimizer sharp svgo',
    )
    expect(text(a)).toContain('added 27 packages, and audited 54 packages in 5s')
    expect(text(a)).toContain('24 packages are looking for funding')
    const b = runCommand('npm install -D vite-imagetools', a)
    expect(text(b)).toContain('added 5 packages, and audited 59 packages in 3s')
    expect(text(b)).toContain('24 packages are looking for funding')
    const c = runCommand('npm install -D vite-imagetools', b)
    expect(text(c)).toContain('up to date, audited 59 packages in 3s')
  })

  it('vite-imagetools solo trae sharp consigo', () => {
    const a = run(installed, 'npm install -D autoprefixer', 'npm install -D vite-imagetools')
    expect(text(a)).toContain('added 12 packages, and audited 39 packages in 4s')
    expect(text(a)).toContain('15 packages are looking for funding')
    expect(isDir(a.vfs, 'node_modules/sharp')).toBe(true)
  })

  it('repetir la instalación no añade nada', () => {
    const a = run(installed, 'npm install -D autoprefixer', 'npm install -D autoprefixer')
    expect(text(a)).toContain('up to date, audited 27 packages')
  })

  it('npm install reinstala también los paquetes de package.json', () => {
    const a = run(installed, 'npm install -D autoprefixer')
    const fresh = runCommand('npm install', a)
    expect(text(fresh)).toContain('added 26 packages, and audited 27 packages')
    expect(isDir(fresh.vfs, 'node_modules/autoprefixer')).toBe(true)
  })

  it('un paquete que no está en la simulación muestra los disponibles', () => {
    const r = runCommand('npm install -D tailwindcss', installed)
    expect(r.recognized).toBe(false)
    expect(text(r)).toContain('Paquetes disponibles: autoprefixer, sass-embedded')
    expect(text(r)).toContain('vite-imagetools')
  })
})
