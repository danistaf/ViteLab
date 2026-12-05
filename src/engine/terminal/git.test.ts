import { describe, expect, it } from 'vitest'
import { installArtifacts, vanillaTemplate } from '../../lessons/shared/projects'
import { listDir, readText, writeText } from '../vfs/vfs'
import { isIgnored, readGitState } from './git'
import { runCommand, sessionFor, type CommandContext, type CommandResult } from './terminal'

const project = { ...vanillaTemplate('mi-web'), ...installArtifacts('mi-web') }
const start: CommandContext = { vfs: project, session: sessionFor(project) }

function run(ctx: CommandContext, ...inputs: string[]): CommandResult {
  let r = runCommand(inputs[0]!, ctx)
  for (const input of inputs.slice(1)) r = runCommand(input, r)
  return r
}
const text = (r: CommandResult) => r.lines.map((l) => l.text).join('\n')

describe('git simulado', () => {
  it('git init crea el repositorio (rama master con su aviso) y no se ve en el árbol', () => {
    const r = run(start, 'git init')
    expect(text(r)).toContain('Initialized empty Git repository in ~/mi-web/.git/')
    expect(text(r)).toContain("hint: Using 'master'")
    expect(readGitState(r.vfs)?.branch).toBe('master')
    expect(listDir(r.vfs, '').map((e) => e.name)).not.toContain('.git')
  })

  it('sin repositorio, los comandos de git explican qué falta', () => {
    const r = run(start, 'git status')
    expect(r.recognized).toBe(false)
    expect(text(r)).toContain('fatal: not a git repository')
  })

  it('.gitignore de la plantilla deja fuera node_modules y dist', () => {
    expect(isIgnored(project, 'node_modules/vite')).toBe(true)
    expect(isIgnored(project, 'dist/index.html')).toBe(true)
    expect(isIgnored(project, 'src/main.js')).toBe(false)
    expect(isIgnored(project, '.vscode/extensions.json')).toBe(false)
    expect(isIgnored(project, '.vscode/settings.json')).toBe(true)
  })

  it('status, add y commit con las salidas de git', () => {
    let r = run(start, 'git init', 'git status')
    expect(text(r)).toContain('No commits yet')
    expect(text(r)).toContain('Untracked files:')
    expect(text(r)).toContain('\tsrc/')
    expect(text(r)).not.toContain('node_modules')

    r = run(r, 'git add .', 'git status')
    expect(text(r)).toContain('Changes to be committed:')
    expect(text(r)).toContain('new file:   index.html')

    r = run(r, 'git commit -m "chore: estructura inicial del proyecto"')
    expect(text(r)).toMatch(
      /^\[master \(root-commit\) [0-9a-f]{7}\] chore: estructura inicial del proyecto/,
    )
    expect(text(r)).toContain(' create mode 100644 index.html')

    r = run(r, 'git status')
    expect(text(r)).toContain('nothing to commit, working tree clean')
  })

  it('detecta cambios sin preparar y un commit sin -m explica cómo hacerlo', () => {
    let r = run(start, 'git init', 'git add .', 'git commit -m "inicio"')
    r = {
      ...r,
      vfs: writeText(r.vfs, 'src/style.css', `${readText(r.vfs, 'src/style.css')}/* x */\n`),
    }
    expect(text(run(r, 'git status'))).toContain('modified:   src/style.css')
    expect(text(run(r, 'git commit'))).toContain('-m')
    const c = run(r, 'git add src/style.css', "git commit -m 'style: comentario'")
    expect(text(c)).toContain(' 1 file changed, 1 insertion(+)')
    const log = run(c, 'git log --oneline')
    expect(log.lines).toHaveLength(2)
    expect(log.lines[0]!.text).toMatch(/^[0-9a-f]{7} \(HEAD -> master\) style: comentario$/)
  })

  it('renombra a main, conecta el remoto y hace push', () => {
    let r = run(start, 'git init', 'git add .', 'git commit -m "inicio"', 'git branch -M main')
    expect(text(run(r, 'git branch'))).toBe('* main')
    expect(text(run(r, 'git push'))).toContain("'origin' does not appear")
    r = run(
      r,
      'git remote add origin https://github.com/alumno/mi-web.git',
      'git push -u origin main',
    )
    expect(text(r)).toContain("branch 'main' set up to track 'origin/main'.")
    expect(text(r)).toContain(' * [new branch]      main -> main')
    expect(text(run(r, 'git push'))).toBe('Everything up-to-date')
    expect(text(run(r, 'git status'))).toContain("Your branch is up to date with 'origin/main'.")
  })

  it('ramas feature: crear, cambiar, fusionar rápido y push sin upstream', () => {
    let r = run(start, 'git init', 'git add .', 'git commit -m "inicio"', 'git branch -M main')
    r = run(
      r,
      'git remote add origin https://github.com/alumno/mi-web.git',
      'git switch -c feature/menu',
    )
    expect(text(r)).toBe("Switched to a new branch 'feature/menu'")
    r = { ...r, vfs: writeText(r.vfs, 'src/menu.js', 'export const menu = []\n') }
    r = run(r, 'git add .', 'git commit -m "feat: menú"')
    expect(text(run(r, 'git push'))).toContain('git push --set-upstream origin feature/menu')

    r = run(r, 'git switch main')
    expect(r.vfs['src/menu.js']).toBeUndefined()
    r = run(r, 'git merge feature/menu')
    expect(text(r)).toContain('Fast-forward')
    expect(r.vfs['src/menu.js']).toBeDefined()
  })
})
