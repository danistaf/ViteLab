import { describe, expect, it } from 'vitest'
import { CAPTURED } from '../../content/realOutputs'
import { isDir, isFile, readText } from '../vfs/vfs'
import { runCommand, sessionFor, type CommandContext, type CommandResult } from './terminal'

const empty: CommandContext = { vfs: {}, session: sessionFor({}) }

function run(ctx: CommandContext, ...inputs: string[]): CommandResult {
  let r = runCommand(inputs[0]!, ctx)
  for (const input of inputs.slice(1)) r = runCommand(input, r)
  return r
}
const text = (r: CommandResult) => r.lines.map((l) => l.text).join('\n')

describe('terminal simulada', () => {
  it('muestra las versiones capturadas de node, npm y git', () => {
    expect(text(runCommand('node -v', empty))).toBe(CAPTURED.node)
    expect(text(runCommand('npm -v', empty))).toBe(CAPTURED.npm)
    expect(text(runCommand('git --version', empty))).toBe(CAPTURED.git)
  })

  it('un comando desconocido muestra ayuda, nunca un error técnico', () => {
    const r = runCommand('rm -rf /', empty)
    expect(r.recognized).toBe(false)
    expect(text(r)).toContain('Comandos disponibles')
  })

  it('crea el proyecto con la plantilla vanilla real', () => {
    const r = runCommand('npm create vite@latest mi-web -- --template vanilla', empty)
    expect(isFile(r.vfs, 'index.html')).toBe(true)
    expect(readText(r.vfs, 'package.json')).toContain('"name": "mi-web"')
    expect(text(r)).toContain('cd mi-web')
    expect(r.session).toMatchObject({ location: 'home', projectName: 'mi-web' })
  })

  it('sin nombre usa vite-project y explica que simula las preguntas', () => {
    const r = runCommand('npm create vite@latest', empty)
    expect(r.session.projectName).toBe('vite-project')
    expect(text(r)).toContain('Select a framework')
  })

  it('guía al alumno si olvida entrar en la carpeta o instalar', () => {
    const created = run(empty, 'npm create vite@latest mi-web -- --template vanilla')
    expect(text(runCommand('npm install', created))).toContain('cd mi-web')
    const inside = runCommand('cd mi-web', created)
    expect(inside.session.location).toBe('project')
    expect(text(runCommand('npm run dev', inside))).toContain('npm install')
  })

  it('flujo completo: install, dev, parar, build y preview', () => {
    const r = run(
      empty,
      'npm create vite@latest mi-web -- --template vanilla',
      'cd mi-web',
      'npm install',
    )
    expect(isDir(r.vfs, 'node_modules/vite')).toBe(true)
    expect(isFile(r.vfs, 'package-lock.json')).toBe(true)

    const dev = runCommand('npm run dev', r)
    expect(text(dev)).toContain(`VITE v${CAPTURED.vite}`)
    expect(text(dev)).toContain('http://localhost:5173/')
    expect(dev.session.server?.kind).toBe('dev')
    expect(dev.events[0]).toEqual({ type: 'request', path: 'index.html' })

    // Con el servidor en marcha la terminal está ocupada
    expect(text(runCommand('npm run build', dev))).toContain('Ctrl+C')
    const stopped = runCommand('q', dev)
    expect(stopped.session.server).toBeNull()

    const build = runCommand('npm run build', stopped)
    expect(text(build)).toContain('modules transformed')
    expect(isFile(build.vfs, 'dist/index.html')).toBe(true)

    const preview = runCommand('npm run preview', build)
    expect(text(preview)).toContain('http://localhost:4173/')
  })

  it('preview sin build explica que falta dist/', () => {
    const r = run(
      empty,
      'npm create vite@latest a -- --template vanilla',
      'cd a',
      'npm i',
      'npm run preview',
    )
    expect(text(r)).toContain('npm run build')
  })

  it('las salidas son deterministas', () => {
    const a = run(
      empty,
      'npm create vite@latest a -- --template vanilla',
      'cd a',
      'npm i',
      'npm run build',
    )
    const b = run(
      empty,
      'npm create vite@latest a -- --template vanilla',
      'cd a',
      'npm i',
      'npm run build',
    )
    expect(text(a)).toBe(text(b))
  })
})
