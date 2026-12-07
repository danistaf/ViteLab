/**
 * Fase 13 contra las salidas reales de ESLint 10.16.0, Prettier 3.10.2, Husky 9.1.7 y
 * lint-staged 17.7.0 (phase-13.real.json, capturadas el 7 dic 2026 a partir del final de la
 * lección 45).
 */
import { describe, expect, it } from 'vitest'
import {
  ESLINT_CONFIG,
  ESLINT_CONFIG_NO_GLOBALS,
  ESLINT_CONFIG_NO_IGNORE,
  MAIN_JS_L46,
  PACKAGE_JSON_L46,
  PACKAGE_JSON_L47,
  PACKAGE_JSON_L48,
  PACKAGE_JSON_L49,
  PRETTIERRC,
  PRETTIER_WRITTEN,
} from '../content/qualityFiles'
import { applyActions, initialActionState } from '../engine/actions'
import { checksBeforeBuild } from '../engine/quality/ci'
import { eslintConfig, lintTargets, runEslint } from '../engine/quality/eslint'
import { approximateFormat, PRETTIER_DEFAULTS, runPrettier } from '../engine/quality/prettier'
import { runValidator } from '../engine/validators/validators'
import {
  ciChecks,
  eslintReport,
  hookState,
  prettierChanges,
  stagedTasks,
} from '../components/visuals/qualityModels'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { readGitState } from '../engine/terminal/git'
import { runCommand, sessionFor, type CommandResult } from '../engine/terminal/terminal'
import type { ProjectSnapshot } from '../engine/types'
import { readText, writeText } from '../engine/vfs/vfs'
import { lessonById } from '.'
import real from './phase-13.real.json'

const R = real as unknown as Record<string, string[]>
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)

/** Ejecuta órdenes seguidas y devuelve el último resultado */
function sh(vfs: ProjectSnapshot, ...commands: string[]): CommandResult {
  let ctx = { vfs, session: sessionFor(vfs) }
  let last: CommandResult | null = null
  for (const c of commands) {
    last = runCommand(c, ctx)
    ctx = { vfs: last.vfs, session: last.session }
  }
  return last!
}
const text = (r: CommandResult) => r.lines.map((l) => l.text)
/** Quita las líneas de cabecera de npm run (> mi-web@0.0.0 lint / > eslint .) */
const write = (vfs: ProjectSnapshot, files: Record<string, string>) =>
  Object.entries(files).reduce((v, [p, c]) => writeText(v, p, c), vfs)

const E45 = () => end(45)
const withEslint = () => {
  const r = sh(E45(), 'npm install -D eslint @eslint/js globals')
  return r.vfs
}

describe('fase 13 · ESLint', () => {
  it('instalar eslint, @eslint/js y globals da la salida real', () => {
    const r = sh(E45(), 'npm install -D eslint @eslint/js globals')
    expect(text(r)).toEqual(R.installEslint)
    // package.json queda como el real (sin el script lint, que se añade a mano)
    const pkg = JSON.parse(readText(r.vfs, 'package.json')!)
    const expected = JSON.parse(PACKAGE_JSON_L46)
    delete expected.scripts.lint
    expect(pkg).toEqual(expected)
  })

  it('sin eslint.config.js, el error real', () => {
    const r = sh(withEslint(), 'npx eslint .')
    expect(text(r)).toEqual(R.eslintNoConfig)
    expect(r.exitCode).toBe(2)
  })

  it('si falta un paquete que importa la configuración, ERR_MODULE_NOT_FOUND', () => {
    const vfs = write(sh(E45(), 'npm install -D eslint').vfs, { 'eslint.config.js': ESLINT_CONFIG })
    const lines = text(sh(vfs, 'npx eslint .'))
    expect(lines.slice(0, 6)).toEqual(R.eslintMissingPackage!.slice(0, 6))
  })

  it('con la configuración del curso: formatearPrecio sin usar (npm run lint real)', () => {
    const vfs = write(withEslint(), {
      'eslint.config.js': ESLINT_CONFIG,
      'package.json': PACKAGE_JSON_L46,
    })
    const r = sh(vfs, 'npm run lint')
    expect(text(r)).toEqual(R.eslint)
    expect(r.exitCode).toBe(1)
    const fixed = sh(write(vfs, { 'src/js/main.js': MAIN_JS_L46 }), 'npm run lint')
    expect(text(fixed)).toEqual(R.eslintFixed)
    expect(fixed.exitCode).toBeUndefined()
  })

  it('sin globals.browser: document y console no están definidos (7 errores reales)', () => {
    const vfs = write(withEslint(), { 'eslint.config.js': ESLINT_CONFIG_NO_GLOBALS })
    expect(text(sh(vfs, 'npx eslint .'))).toEqual(R.eslintNoGlobals)
  })

  it('sin globalIgnores también revisa dist/ (11 archivos en vez de 7) y no encuentra más', () => {
    const base = sh(withEslint(), 'npm run build').vfs
    const vfs = write(base, { 'eslint.config.js': ESLINT_CONFIG_NO_IGNORE })
    const config = eslintConfig(vfs)!
    expect(lintTargets(vfs, config)).toHaveLength(11)
    expect(
      lintTargets(
        write(base, { 'eslint.config.js': ESLINT_CONFIG }),
        eslintConfig(write(base, { 'eslint.config.js': ESLINT_CONFIG }))!,
      ),
    ).toHaveLength(7)
    expect(text(sh(vfs, 'npx eslint .'))).toEqual(R.eslintNoIgnore)
  })

  it('una variable con valor sin usar', () => {
    const vfs = write(withEslint(), {
      'eslint.config.js': ESLINT_CONFIG,
      'src/js/main.js': MAIN_JS_L46,
      'src/js/servicios.js': `${readText(E45(), 'src/js/servicios.js')!}\nconst sinUsar = 1\n`,
    })
    const run = runEslint(vfs)
    expect(run.kind === 'done' && run.problems).toEqual([
      {
        path: 'src/js/servicios.js',
        line: 6,
        column: 7,
        rule: 'no-unused-vars',
        message: "'sinUsar' is assigned a value but never used",
      },
    ])
  })
})

describe('fase 13 · npm', () => {
  it('prettier exacto, husky y lint-staged dan las salidas reales', () => {
    const r1 = sh(withEslint(), 'npm install -D --save-exact prettier')
    expect(text(r1)).toEqual(R.installPrettier)
    expect(JSON.parse(readText(r1.vfs, 'package.json')!).devDependencies.prettier).toBe('3.10.2')
    const r2 = sh(r1.vfs, 'npm install -D husky')
    expect(text(r2)).toEqual(R.installHusky)
    const r3 = sh(r2.vfs, 'npm install -D lint-staged')
    expect(text(r3)).toEqual(R.installLintStaged)
  })
})

describe('fase 13 · Prettier', () => {
  // Como en la lección 47: el final de la 46 y Prettier instalado
  const ready = () =>
    sh(
      write(withEslint(), {
        'eslint.config.js': ESLINT_CONFIG,
        'package.json': PACKAGE_JSON_L46,
        'src/js/main.js': MAIN_JS_L46,
      }),
      'npm install -D --save-exact prettier',
    ).vfs

  it('sin .prettierrc marca 10 archivos (salida real)', () => {
    expect(text(sh(ready(), 'npx prettier --check .'))).toEqual(R.prettierDefault)
  })

  it('con .prettierrc del curso marca 3 y --write los deja como Prettier real', () => {
    const vfs = write(ready(), { '.prettierrc': PRETTIERRC, 'package.json': PACKAGE_JSON_L47 })
    const check = sh(vfs, 'npx prettier --check .')
    expect(text(check)).toEqual(R.prettierCheck)
    expect(check.exitCode).toBe(1)
    const w = sh(vfs, 'npm run format')
    const norm = (l: string) => l.replace(/ \d+ms/, ' #ms')
    expect(text(w).slice(4).map(norm)).toEqual(R.prettierWrite!.map(norm))
    for (const [path, content] of Object.entries(PRETTIER_WRITTEN)) {
      expect(readText(w.vfs, path)).toBe(content)
    }
    expect(text(sh(w.vfs, 'npx prettier --check .'))).toEqual([
      'Checking formatting...',
      'All matched files use Prettier code style!',
    ])
  })
})

describe('fase 13 · Husky y lint-staged', () => {
  const formatted = () => {
    const vfs = write(sh(withEslint(), 'npm install -D --save-exact prettier').vfs, {
      'eslint.config.js': ESLINT_CONFIG,
      'package.json': PACKAGE_JSON_L47,
      'src/js/main.js': MAIN_JS_L46,
      '.prettierrc': PRETTIERRC,
      ...PRETTIER_WRITTEN,
    })
    return sh(vfs, 'git add .', 'git commit -m "chore: ESLint y Prettier"').vfs
  }

  it('husky init: pre-commit con npm test, prepare y core.hooksPath', () => {
    const r = sh(formatted(), 'npm install -D husky', 'npx husky init')
    expect(text(r)).toEqual([])
    expect(readText(r.vfs, '.husky/pre-commit')).toBe('npm test\n')
    expect(readText(r.vfs, 'package.json')).toBe(PACKAGE_JSON_L48)
    expect(readGitState(r.vfs)!.hooksPath).toBe('.husky/_')
    // .husky/_ no entra en Git (su .gitignore tiene *)
    const status = text(sh(r.vfs, 'git status'))
    expect(status.join('\n')).not.toContain('.husky/_')
  })

  it('sin script test, el hook falla y no hay commit (salida real)', () => {
    const v = sh(formatted(), 'npm install -D husky', 'npx husky init', 'git add .').vfs
    const r = sh(v, 'git commit -m "chore: husky"')
    expect(text(r)).toEqual(R.commitNoTest)
    expect(readGitState(r.vfs)!.commits).toHaveLength(readGitState(v)!.commits.length)
  })

  it('con npm run lint en el hook: lint y después el commit', () => {
    let v = sh(formatted(), 'npm install -D husky', 'npx husky init').vfs
    v = write(v, { '.husky/pre-commit': 'npm run lint\n' })
    const r = sh(v, 'git add .', 'git commit -m "chore: husky"')
    const lines = text(r)
    expect(lines.slice(0, 4)).toEqual(R.commitLintHook!.slice(0, 4))
    expect(lines[4]).toMatch(/^\[main [0-9a-f]{7}\] chore: husky$/)
    // Un error de ESLint para el commit
    const bad = write(r.vfs, {
      'src/js/servicios.js': `${readText(r.vfs, 'src/js/servicios.js')!}\nconst sinUsar = 1\n`,
    })
    const failed = sh(bad, 'git add .', 'git commit -m "feat: algo"')
    expect(text(failed)).toEqual(R.commitLintFail)
    // --no-verify se lo salta
    const skipped = sh(bad, 'git add .', 'git commit --no-verify -m "feat: algo"')
    expect(text(skipped)[0]).toMatch(/^\[main [0-9a-f]{7}\] feat: algo$/)
  })

  const staged = () => {
    let v = sh(
      formatted(),
      'npm install -D husky',
      'npx husky init',
      'npm install -D lint-staged',
    ).vfs
    v = write(v, { 'package.json': PACKAGE_JSON_L49, '.husky/pre-commit': 'npx lint-staged\n' })
    return sh(v, 'git add .', 'git commit --no-verify -m "chore: lint-staged"').vfs
  }
  const hashless = (lines: string[]) =>
    lines
      .map((l) => l.replace(/\([0-9a-f]{7}\)/, '(#)').replace(/^\[main [0-9a-f]{7}\]/, '[main #]'))
      .filter((l) => !/^ \d+ files? changed| create mode/.test(l))

  it('lint-staged: falla ESLint en el archivo preparado (salida real)', () => {
    const v = write(staged(), {
      'src/js/servicios.js': `${readText(staged(), 'src/js/servicios.js')!}\nconst sinUsar = 1\n`,
    })
    const r = sh(v, 'git add src/js/servicios.js', 'git commit -m "feat: algo"')
    expect(hashless(text(r))).toEqual(hashless(R.lintStagedFail!))
  })

  it('lint-staged: falla Prettier en un CSS (salida real)', () => {
    const css = readText(staged(), 'src/css/style.css')!
    const v = write(staged(), { 'src/css/style.css': `${css}\n\n/* prueba del hook */\n` })
    const r = sh(v, 'git add src/css/style.css', 'git commit -m "style: algo"')
    expect(hashless(text(r))).toEqual(hashless(R.lintStagedFormat!))
  })

  it('lint-staged sin archivos preparados', () => {
    expect(text(sh(staged(), 'git commit -m "docs: nada"'))).toEqual(R.lintStagedNoFiles)
  })
})

describe('fase 13 · lecciones', () => {
  const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
  const check = (id: number, vfs: ProjectSnapshot) => {
    const c = lessonById(id)!.challenge
    if (c.type !== 'edit-file') throw new Error('reto inesperado')
    return runValidator(c.validator, {
      vfs,
      content: readText(vfs, c.file),
      original: readText(start(id), c.file),
    })
  }

  it.each([46, 47, 48, 49, 50])('lección %i: el reto falla al empezar y pasa al final', (id) => {
    expect(check(id, start(id)).ok).toBe(false)
    expect(check(id, end(id))).toEqual({ ok: true })
  })

  it('los archivos que revisa Prettier al final de cada lección están en la base real', () => {
    for (const id of [46, 47, 48, 49, 50]) {
      const run = runPrettier(end(id))
      expect(run.files.filter((f) => !f.exact).map((f) => f.path)).toEqual([])
    }
    // Desde la lección 47 todo tiene el formato del curso
    expect(runPrettier(end(50)).files.filter((f) => f.changed)).toEqual([])
  })

  it('en cada paso de las lecciones 46–50, Prettier sale de la base real (no aproximado)', () => {
    for (const id of [46, 47, 48, 49, 50]) {
      const lesson = lessonById(id)!
      for (const actions of [
        lesson.challenge.solution.actions,
        'run' in lesson.endState ? (lesson.endState.run ?? []) : [],
      ]) {
        let state = initialActionState(start(id))
        for (const a of actions) {
          state = applyActions({ ...state }, [a])
          const approx = runPrettier(state.vfs).files.filter((f) => !f.exact)
          expect(approx.map((f) => `${id}: ${f.path}`)).toEqual([])
        }
      }
    }
  })

  it('lección 48: el commit pasa por el hook y queda guardado', () => {
    const state = readGitState(end(48))!
    expect(state.hooksPath).toBe('.husky/_')
    expect(state.commits.at(-1)!.message).toBe('chore: ESLint, Prettier y Husky')
    expect(hookState(end(48)).commands).toEqual(['npm run lint'])
  })

  it('lección 49: lint-staged solo ve package.json en su commit', () => {
    const before = applyActions({ ...initialActionState(start(49)) }, [
      { type: 'command', input: 'npm install -D lint-staged' },
      { type: 'write', path: 'package.json', content: PACKAGE_JSON_L49 },
      { type: 'write', path: '.husky/pre-commit', content: 'npx lint-staged\n' },
      { type: 'command', input: 'git add .' },
    ]).vfs
    expect(stagedTasks(before).rows).toEqual([
      { path: '.husky/pre-commit', tasks: [] },
      { path: 'package.json', tasks: [{ glob: '*.{js,css,html,json}', task: 'prettier --check' }] },
    ])
    const lines = text(sh(before, 'git commit -m "chore: lint-staged"'))
    expect(lines).toContain('    *.{js,css,html,json} — 1 file')
    expect(lines).toContain('✔ prettier --check')
    expect(lines.at(-1)).toMatch(/^ 2 files changed/)
  })

  it('lección 50: GitHub Actions (simulado) pasa Lint y Check formatting antes de Build', () => {
    const { run } = ciChecks(end(50))
    expect(run!.steps.filter((s) => s.status === 'fail')).toEqual([])
    expect(run!.ok).toBe(true)
    expect(run!.steps.map((s) => s.name)).toEqual([
      'Checkout',
      'Set up Node',
      'Install dependencies',
      'Lint',
      'Check formatting',
      'Build',
      'Setup Pages',
      'Upload artifact',
      'Deploy to GitHub Pages',
    ])
    const broken = ciChecks(end(50), true).run!
    expect(broken.ok).toBe(false)
    expect(broken.steps.find((s) => s.status === 'fail')!.name).toBe('Lint')
    expect(broken.steps.at(-1)!.status).toBe('skipped')
    // Con el workflow de la lección 45 no hay comprobaciones antes del build
    expect(checksBeforeBuild(end(49))).toEqual({ lint: false, format: false })
  })

  it('el informe de ESLint de la visual sigue a los interruptores', () => {
    expect(eslintReport(end(45)).configured).toBe(false)
    expect(eslintReport(end(45)).problems.map((p) => p.line)).toEqual([2])
    expect(eslintReport(end(46), { browserGlobals: false }).problems).toHaveLength(6)
    expect(eslintReport(end(46)).problems).toEqual([])
  })

  it('la visual de Prettier enseña los 3 archivos del curso con los cambios reales', () => {
    const vfs = write(end(46), {
      '.prettierrc': PRETTIERRC,
      'package.json': PACKAGE_JSON_L47,
    })
    const after = applyActions({ ...initialActionState(vfs) }, [
      { type: 'command', input: 'npm install -D --save-exact prettier' },
    ]).vfs
    const { changes } = prettierChanges(after)
    expect(changes.map((c) => c.path)).toEqual([
      'servicios.html',
      'src/css/style.css',
      'vite.config.js',
    ])
    expect(changes.every((c) => c.exact)).toBe(true)
  })

  it('las reglas aproximadas no rompen el código: comillas dentro de otras cadenas', () => {
    const src = 'const a = "x";\nconst b = \'a[href="#c"]\';\nconst c = `y "${a}"`;\n'
    expect(
      approximateFormat('babel', src, { ...PRETTIER_DEFAULTS, semi: false, singleQuote: true }),
    ).toBe('const a = \'x\'\nconst b = \'a[href="#c"]\'\nconst c = `y "${a}"`\n')
  })
})
