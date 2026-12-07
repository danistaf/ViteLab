/**
 * Terminal simulada. No ejecuta nada real: cada comando admitido tiene una salida
 * determinista (copiada de una ejecución real, ver content/realOutputs.ts) y un efecto
 * sobre el proyecto virtual. Un comando desconocido muestra ayuda, nunca un error técnico.
 */
import { compressionOptions } from '../perf/compression'
import { CAPTURED, DEV_READY_MS, packageLockStub } from '../../content/realOutputs'
import { hookLogs, inlinePlugins } from '../config/plugins'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import {
  configBaseFor,
  previewPort,
  serverPort,
  unsimulatedBuildOptions,
  type ViteCommand,
} from '../config/viteConfig'
import { formatVitest, runVitest } from '../test/vitest'
import { formatBuildOutput, hasDist, simulateBuild, type BuildResult } from '../simulator/build'
import { devRequests, previewRequests } from '../simulator/simulator'
import { runGit } from './git'
import { formatEslint, lintFailed, runEslint } from '../quality/eslint'
import { huskyInit, huskySetup, preCommitCommands } from '../quality/husky'
import { runLintStaged } from '../quality/lintStaged'
import { applyWrite, formatCheck, formatWrite, runPrettier } from '../quality/prettier'
import { EXTRA_PACKAGES, npmInstallPackages } from './npmPackages'
import type { ProjectSnapshot, SimEvent } from '../types'
import {
  isDir,
  isFile,
  listDir,
  normalizePath,
  readText,
  remove,
  writeFile,
  writeText,
} from '../vfs/vfs'

export type LineTone = 'normal' | 'muted' | 'success' | 'error' | 'warning' | 'accent' | 'input'

export interface TermLine {
  text: string
  tone?: LineTone
}

export interface TerminalSession {
  /** Dónde está el alumno: su carpeta personal o dentro del proyecto */
  location: 'home' | 'project'
  projectName: string | null
  /** Servidor en marcha (dev o preview): bloquea la terminal hasta pararlo */
  /** mode: el de --mode (o el del último build, para preview) */
  server: { kind: 'dev' | 'preview'; port: number; mode?: string } | null
  /** Modo del último build correcto (vite build --mode …) */
  buildMode?: string
}

export interface CommandContext {
  vfs: ProjectSnapshot
  session: TerminalSession
}

export interface CommandResult extends CommandContext {
  lines: TermLine[]
  events: SimEvent[]
  /** false si el comando no está en la tabla de comandos admitidos */
  recognized: boolean
  clear?: boolean
  build?: BuildResult
  /** Código de salida si el comando falla (1: errores, 2: error grave, 127: no existe) */
  exitCode?: number
}

export const DEFAULT_PROJECT_NAME = 'vite-project'

/** Comandos que aparecen en la ayuda y en el autocompletado */
export const KNOWN_COMMANDS = [
  'node -v',
  'npm -v',
  'git --version',
  'git init',
  'git status',
  'git add .',
  'git commit -m',
  'git log --oneline',
  'git branch',
  'git switch',
  'git merge',
  'git remote add origin',
  'git push -u origin main',
  'npm create vite@latest',
  'cd',
  'ls',
  'cat',
  'npm install',
  'npm install -D autoprefixer',
  'npm install -D sass-embedded',
  'npm install -D vite-plugin-html-inject',
  'npm run dev',
  'npm run build',
  'npm run preview',
  'npm install -D vitest',
  'npm test',
  'npx vite build --mode',
  'npx vitest run',
  'npm install -D eslint @eslint/js globals',
  'npx eslint .',
  'npm run lint',
  'npm install -D --save-exact prettier',
  'npx prettier --check .',
  'npx prettier --write .',
  'npm run format',
  'npm install -D husky',
  'npx husky init',
  'npm install -D lint-staged',
  'npx lint-staged',
  'git commit --no-verify -m',
  'clear',
  'help',
]

/** Sesión coherente con un proyecto: si hay package.json, estamos dentro del proyecto. */
export function sessionFor(vfs: ProjectSnapshot): TerminalSession {
  const pkg = readText(vfs, 'package.json')
  if (pkg === undefined) return { location: 'home', projectName: null, server: null }
  return {
    location: 'project',
    projectName: packageName(pkg) ?? DEFAULT_PROJECT_NAME,
    server: null,
  }
}

export function promptFor(session: TerminalSession): string {
  return session.location === 'project' && session.projectName
    ? `~/${session.projectName} $`
    : '~ $'
}

function packageName(pkg: string): string | null {
  try {
    const name = (JSON.parse(pkg) as { name?: unknown }).name
    return typeof name === 'string' ? name : null
  } catch {
    return null
  }
}

function scripts(vfs: ProjectSnapshot): Record<string, string> {
  try {
    const pkg = JSON.parse(readText(vfs, 'package.json') ?? '{}') as {
      scripts?: Record<string, string>
    }
    return pkg.scripts ?? {}
  } catch {
    return {}
  }
}

/**
 * La opción base de vite.config.js / .ts. Por defecto, la del build; con una función
 * ({ command }) => …, en dev puede ser otra.
 */
export function configBase(
  vfs: ProjectSnapshot,
  command: ViteCommand = 'build',
  mode?: string,
): string {
  return configBaseFor(vfs, {
    command,
    mode: mode ?? (command === 'build' ? 'production' : 'development'),
  })
}

export function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean)
}

const out = (text: string, tone?: LineTone): TermLine => ({ text, tone })

function result(
  ctx: CommandContext,
  lines: TermLine[],
  extra: Partial<CommandResult> = {},
): CommandResult {
  return { vfs: ctx.vfs, session: ctx.session, lines, events: [], recognized: true, ...extra }
}

function helpLines(intro?: string): TermLine[] {
  return [
    ...(intro ? [out(intro, 'warning')] : []),
    out('Comandos disponibles en esta terminal simulada:', 'muted'),
    out('  node -v · npm -v · git --version'),
    out('  npm create vite@latest [nombre] -- --template vanilla'),
    out('  cd <carpeta> · cd .. · ls · cat <archivo>'),
    out('  npm install · npm run dev · npm run build · npm run preview · npm test'),
    out('  npx vite [build|preview] [--mode modo] · npx vitest run'),
    out('  npx eslint . · npx prettier --check . · npx prettier --write .'),
    out('  npx husky init · npx lint-staged · npm run lint · npm run format'),
    out('  git init · git status · git add · git commit -m "…" · git log --oneline'),
    out('  git branch · git switch · git merge · git remote add · git push'),
    out('  clear · help'),
  ]
}

/** Ejecuta una línea en la terminal simulada. Función pura. */
export function runCommand(input: string, ctx: CommandContext): CommandResult {
  const argv = tokenize(input)
  const line = argv.join(' ')
  const lower = line.toLowerCase()

  // Con un servidor en marcha la terminal está ocupada, como en la realidad
  if (ctx.session.server) {
    if (lower === 'q' || lower === '^c' || lower === 'ctrl+c') {
      return result(ctx, [out('Servidor detenido.', 'muted')], {
        session: { ...ctx.session, server: null },
      })
    }
    return result(
      ctx,
      [
        out(
          `El servidor de ${ctx.session.server.kind} sigue en marcha y ocupa esta terminal. Escribe q o pulsa Ctrl+C para pararlo.`,
          'warning',
        ),
      ],
      { recognized: false },
    )
  }

  if (argv.length === 0) return result(ctx, [])

  if (lower === 'clear' || lower === 'cls') return result(ctx, [], { clear: true })
  if (lower === 'help' || lower === 'ayuda') return result(ctx, helpLines())

  if (lower === 'node -v' || lower === 'node --version') return result(ctx, [out(CAPTURED.node)])
  if (lower === 'npm -v' || lower === 'npm --version') return result(ctx, [out(CAPTURED.npm)])
  if (lower === 'git --version') return result(ctx, [out(CAPTURED.git)])

  const [cmd, sub, ...rest] = argv
  if (cmd === 'git') {
    if (ctx.session.location !== 'project') {
      return result(
        ctx,
        [
          out('fatal: not a git repository (or any of the parent directories): .git', 'error'),
          out(
            ctx.session.projectName
              ? `Entra primero en el proyecto: cd ${ctx.session.projectName}`
              : 'Crea antes el proyecto con npm create vite@latest.',
            'muted',
          ),
        ],
        { recognized: false },
      )
    }
    if (sub === 'commit') {
      const hooked = commitWithHook(argv, input, ctx)
      if (hooked) return hooked
    }
    const r = runGit(argv.slice(1), input, ctx.vfs, ctx.session.projectName ?? DEFAULT_PROJECT_NAME)
    return result(
      { ...ctx, vfs: r.vfs },
      r.lines.map((l) => out(l.text, l.tone)),
      {
        recognized: r.ok,
      },
    )
  }
  if (cmd === 'npm' && (sub === 'create' || sub === 'init') && rest[0]?.startsWith('vite')) {
    return createVite(rest.slice(1), ctx)
  }
  if (cmd === 'cd')
    return changeDir(rest.length > 0 ? [sub ?? '', ...rest].join(' ') : (sub ?? ''), ctx)
  if (cmd === 'ls' || cmd === 'dir') return listFiles(sub, ctx)
  if (cmd === 'cat' || cmd === 'type') return catFile(sub, ctx)
  if (cmd === 'npm' && (sub === 'install' || sub === 'i' || sub === 'add')) {
    return npmInstall(ctx, rest)
  }
  if (cmd === 'npm' && sub === 'run') return npmRun(rest[0], ctx)
  if (cmd === 'npm' && (sub === 'test' || sub === 't')) return npmRun('test', ctx)
  if (cmd === 'npx' && sub) return npx([sub, ...rest], ctx)
  if (cmd === 'npm' && (sub === 'start' || sub === 'dev' || sub === 'build' || sub === 'preview')) {
    return result(
      ctx,
      [
        out(
          `¿Querías decir "npm run ${sub === 'start' ? 'dev' : sub}"? Los scripts se lanzan con npm run.`,
          'warning',
        ),
      ],
      { recognized: false },
    )
  }

  return result(ctx, helpLines(`No conozco "${line}" en esta simulación.`), { recognized: false })
}

function createVite(args: string[], ctx: CommandContext): CommandResult {
  if (ctx.session.location === 'project') {
    return result(
      ctx,
      [out('Ya estás dentro de un proyecto. Sal con "cd .." para crear otro.', 'warning')],
      { recognized: false },
    )
  }
  if (ctx.session.projectName) {
    return result(
      ctx,
      [
        out(
          `Ya existe la carpeta ${ctx.session.projectName}. Entra con "cd ${ctx.session.projectName}".`,
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  const positional = args.filter((a) => a !== '--' && !a.startsWith('-'))
  const templateIndex = args.findIndex((a) => a === '--template' || a === '-t')
  const template = templateIndex >= 0 ? args[templateIndex + 1] : undefined
  const name = positional.find((a) => a !== template) ?? DEFAULT_PROJECT_NAME
  if (template && template !== 'vanilla') {
    return result(
      ctx,
      [
        out(
          `En este curso usamos la plantilla vanilla (HTML, CSS y JavaScript sin framework). Prueba: npm create vite@latest ${name} -- --template vanilla`,
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  let vfs: ProjectSnapshot = {}
  for (const [path, entry] of Object.entries(VANILLA_TEMPLATE)) {
    vfs = writeFile(
      vfs,
      path,
      entry.kind === 'text'
        ? { kind: 'text', content: entry.content.replaceAll('__NAME__', name) }
        : entry,
    )
  }
  const interactive = template === undefined
  const lines: TermLine[] = [
    out('> npx', 'muted'),
    out(
      `> create-vite${positional.length ? ` ${name}` : ''}${template ? ` --template ${template}` : ''}`,
      'muted',
    ),
    out(''),
    out(`create-vite v${CAPTURED.createVite}`, 'accent'),
    out(''),
    out('│'),
    ...(interactive
      ? [
          out(`◇  Project name:`),
          out(`│  ${name}`),
          out('│'),
          out('◇  Select a framework:'),
          out('│  Vanilla'),
          out('│'),
          out('◇  Select a variant:'),
          out('│  JavaScript'),
          out('│'),
        ]
      : []),
    out(`◇  Scaffolding project in ~/${name}...`),
    out('│'),
    out('└  Done. Now run:', 'success'),
    out(''),
    out(`  cd ${name}`),
    out('  npm install'),
    out('  npm run dev'),
  ]
  if (interactive) {
    lines.push(
      out(''),
      out(
        '(Simulación: la herramienta real te hace estas preguntas; aquí se eligen Vanilla y JavaScript.)',
        'muted',
      ),
    )
  }
  return result({ vfs, session: { ...ctx.session, projectName: name } }, lines)
}

function changeDir(target: string, ctx: CommandContext): CommandResult {
  const t = normalizePath(target)
  const { session } = ctx
  if (t === '' || target === '~') {
    return result(ctx, [], { session: { ...session, location: 'home' } })
  }
  if (session.location === 'project') {
    if (target === '..' || target === '../')
      return result(ctx, [], { session: { ...session, location: 'home' } })
    if (isDir(ctx.vfs, t)) {
      return result(ctx, [
        out(
          `En esta simulación la terminal se queda en la raíz del proyecto. Usa "ls ${t}" para ver su contenido.`,
          'muted',
        ),
      ])
    }
  } else if (session.projectName && t === session.projectName) {
    return result(ctx, [], { session: { ...session, location: 'project' } })
  }
  return result(
    ctx,
    [out(`No existe la carpeta "${target}" aquí. Usa "ls" para ver qué hay.`, 'warning')],
    { recognized: false },
  )
}

function listFiles(dir: string | undefined, ctx: CommandContext): CommandResult {
  if (ctx.session.location === 'home') {
    return result(
      ctx,
      ctx.session.projectName
        ? [out(`${ctx.session.projectName}/`, 'accent')]
        : [out('(carpeta vacía)', 'muted')],
    )
  }
  const d = normalizePath(dir ?? '')
  if (d !== '' && !isDir(ctx.vfs, d)) {
    return result(ctx, [out(`No existe la carpeta "${dir}".`, 'warning')], { recognized: false })
  }
  const entries = listDir(ctx.vfs, d)
  if (entries.length === 0) return result(ctx, [out('(carpeta vacía)', 'muted')])
  return result(
    ctx,
    entries.map((e) =>
      out(e.type === 'dir' ? `${e.name}/` : e.name, e.type === 'dir' ? 'accent' : 'normal'),
    ),
  )
}

function catFile(path: string | undefined, ctx: CommandContext): CommandResult {
  const p = normalizePath(path ?? '')
  const entry = ctx.session.location === 'project' ? ctx.vfs[p] : undefined
  if (!entry || entry.kind === 'dir') {
    return result(
      ctx,
      [
        out(
          path ? `No encuentro el archivo "${path}".` : 'Indica un archivo: cat index.html',
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  if (entry.kind === 'image')
    return result(ctx, [
      out(`(${p} es una imagen ${entry.format.toUpperCase()} de ${entry.bytes} bytes)`, 'muted'),
    ])
  if (entry.kind === 'binary')
    return result(ctx, [out(`(${p}: ${entry.description}, ${entry.bytes} bytes)`, 'muted')])
  return result(
    ctx,
    entry.content.split('\n').map((t) => out(t)),
  )
}

function needProject(ctx: CommandContext): CommandResult | null {
  if (ctx.session.location === 'project' && isFile(ctx.vfs, 'package.json')) return null
  const hint = ctx.session.projectName
    ? `Entra primero en la carpeta del proyecto: cd ${ctx.session.projectName}`
    : 'Todavía no hay proyecto. Créalo con: npm create vite@latest'
  return result(ctx, [out(`Aquí no hay ningún package.json. ${hint}`, 'warning')], {
    recognized: false,
  })
}

function npmInstall(ctx: CommandContext, args: string[] = []): CommandResult {
  const blocked = needProject(ctx)
  if (blocked) return blocked
  const dev = args.some((a) => a === '-D' || a === '--save-dev')
  const exact = args.some((a) => a === '-E' || a === '--save-exact')
  // lint-staged@17.7.0 → lint-staged (la versión del curso es la única simulada)
  const names = args.filter((a) => !a.startsWith('-')).map((a) => a.replace(/(.)@[^/]*$/, '$1'))
  const unknown = names.filter((n) => !(n in EXTRA_PACKAGES))
  if (unknown.length > 0) {
    return result(
      ctx,
      [
        out(`En esta simulación no se puede instalar ${unknown.join(', ')}.`, 'warning'),
        out(`Paquetes disponibles: ${Object.keys(EXTRA_PACKAGES).join(', ')}`, 'muted'),
      ],
      { recognized: false },
    )
  }
  const outcome = npmInstallPackages(ctx.vfs, names, dev, exact)
  const name = ctx.session.projectName ?? DEFAULT_PROJECT_NAME
  let vfs = writeText(outcome.vfs, 'package-lock.json', packageLockStub(name))
  // "prepare": "husky" se ejecuta al instalar (npm no enseña su salida)
  if (scripts(vfs).prepare === 'husky' && isDir(vfs, 'node_modules/husky')) vfs = huskySetup(vfs)
  return result({ ...ctx, vfs }, [
    ...outcome.warnings.map((t) => out(t, 'warning')),
    out(''),
    ...outcome.lines.map((t) => out(t, t.startsWith('found') ? 'success' : 'normal')),
  ])
}

function npmRun(script: string | undefined, ctx: CommandContext): CommandResult {
  const blocked = needProject(ctx)
  if (blocked) return blocked
  const available = scripts(ctx.vfs)
  if (!script || !(script in available)) {
    return result(
      ctx,
      [
        out(
          script
            ? `Este proyecto no tiene el script "${script}".`
            : 'Indica qué script quieres lanzar.',
          'warning',
        ),
        out(`Scripts disponibles: ${Object.keys(available).join(', ') || '(ninguno)'}`, 'muted'),
      ],
      { recognized: false },
    )
  }
  const command = available[script]!
  if (!isDir(ctx.vfs, 'node_modules')) {
    return result(
      ctx,
      [
        out(`> ${command}`, 'muted'),
        out(
          `"${command.split(' ')[0]}" no se reconoce: faltan las dependencias. Ejecuta antes npm install.`,
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  const name = ctx.session.projectName ?? DEFAULT_PROJECT_NAME
  const header = [
    out(''),
    out(`> ${name}@0.0.0 ${script}`, 'muted'),
    out(`> ${command}`, 'muted'),
    out(''),
  ]
  return runTool(tokenize(command), ctx, header, script)
}

/** Herramientas de la fase 13 o, si no, vite/vitest */
function runTool(
  args: string[],
  ctx: CommandContext,
  header: TermLine[],
  script: string | null,
): CommandResult {
  return runQualityTool(args, ctx, header) ?? runCli(args, ctx, header, script)
}

/** npx vite …, npx vitest … (sin las líneas «> script» de npm) */
function npx(args: string[], ctx: CommandContext): CommandResult {
  const blocked = needProject(ctx)
  if (blocked) return blocked
  const bin = args[0]
  if ((bin === 'vite' || bin === 'vitest') && !isDir(ctx.vfs, `node_modules/${bin}`)) {
    return result(
      ctx,
      [
        out(
          bin === 'vite'
            ? 'Vite no está instalado en este proyecto. Ejecuta antes npm install.'
            : 'Vitest no está instalado en este proyecto. Instálalo con npm install -D vitest.',
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  const quality = QUALITY_BINS[bin ?? '']
  if (quality && !isDir(ctx.vfs, `node_modules/${bin}`)) {
    return result(
      ctx,
      [
        out(
          `${quality} no está instalado en este proyecto. Instálalo con npm install -D ${bin}.`,
          'warning',
        ),
      ],
      { recognized: false, exitCode: 1 },
    )
  }
  return runTool(args, ctx, [], null)
}

const QUALITY_BINS: Record<string, string> = {
  eslint: 'ESLint',
  prettier: 'Prettier',
  husky: 'Husky',
  'lint-staged': 'lint-staged',
}

export interface ViteCli {
  tool: 'vite' | 'vitest'
  /** dev, build o preview (vite); run o watch (vitest) */
  action: 'dev' | 'build' | 'preview' | 'run' | 'watch'
  mode?: string
}

/** Entiende una orden de vite o vitest: «vite build --mode staging», «vitest run»… */
export function parseViteCli(args: string[]): ViteCli | null {
  const [bin, ...rest] = args
  const modeAt = rest.findIndex((a) => a === '--mode' || a === '-m')
  const inline = rest.find((a) => a.startsWith('--mode='))
  const mode = modeAt >= 0 ? rest[modeAt + 1] : inline?.slice('--mode='.length)
  const positional = rest.filter((a, i) => !a.startsWith('-') && (modeAt < 0 || i !== modeAt + 1))
  const sub = positional[0]
  if (bin === 'vite') {
    if (!sub || sub === 'dev' || sub === 'serve') return { tool: 'vite', action: 'dev', mode }
    if (sub === 'build' || sub === 'preview') return { tool: 'vite', action: sub, mode }
    return null
  }
  if (bin === 'vitest') {
    if (sub === 'run' || rest.includes('--run')) return { tool: 'vitest', action: 'run', mode }
    if (!sub || sub === 'watch' || sub === 'dev') return { tool: 'vitest', action: 'watch', mode }
    return null
  }
  return null
}

const toneFor = (t: string): LineTone =>
  t.startsWith('✓')
    ? 'success'
    : t.startsWith('✗') || t.startsWith('error')
      ? 'error'
      : t.startsWith('⚠')
        ? 'warning'
        : 'normal'

function runCli(
  args: string[],
  ctx: CommandContext,
  header: TermLine[],
  script: string | null,
): CommandResult {
  const cli = parseViteCli(args)
  if (!cli) {
    return result(ctx, [
      ...header,
      out(
        script
          ? `(El script "${script}" no se simula en esta lección.)`
          : `(La simulación no entiende "${args.join(' ')}".)`,
        'muted',
      ),
    ])
  }

  if (cli.tool === 'vitest') {
    const run = runVitest(ctx.vfs)
    const lines = formatVitest(ctx.vfs, run, `~/${ctx.session.projectName ?? DEFAULT_PROJECT_NAME}`)
    const note =
      cli.action === 'watch'
        ? [
            out(
              '(Simulación) Sin run, Vitest se queda vigilando los archivos y repite las pruebas al guardar. Aquí se ejecutan una vez, como con vitest run.',
              'muted',
            ),
          ]
        : []
    return result(ctx, [...header, ...lines.map((l) => out(l.text, l.tone)), ...note], {
      exitCode: run.failed > 0 || run.empty ? 1 : undefined,
    })
  }

  const devMode = cli.mode ?? 'development'
  const buildMode = cli.mode ?? 'production'

  if (cli.action === 'dev') {
    const port = serverPort(ctx.vfs)
    const base = configBase(ctx.vfs, 'serve', devMode)
    return result(
      ctx,
      [
        ...header,
        ...devStartLogs(ctx.vfs).map((t) => out(t)),
        out(`  VITE v${CAPTURED.vite}  ready in ${DEV_READY_MS} ms`, 'success'),
        out(''),
        out(`  ➜  Local:   http://localhost:${port}${base === './' ? '/' : base}`, 'accent'),
        out('  ➜  Network: use --host to expose', 'muted'),
        out('  ➜  press h + enter to show help', 'muted'),
      ],
      {
        session: { ...ctx.session, server: { kind: 'dev', port, mode: devMode } },
        events: devRequests(ctx.vfs),
      },
    )
  }

  if (cli.action === 'build') {
    const base = configBase(ctx.vfs, 'build', buildMode)
    const build = simulateBuild(ctx.vfs, { base, mode: buildMode })
    const duration = 60 + build.modules * 7
    const unsimulated = unsimulatedBuildOptions(ctx.vfs)
    const notice = unsimulated.length
      ? [
          out(
            `(Simulación) ${unsimulated.join(' y ')} no se aplica${unsimulated.length > 1 ? 'n' : ''} aquí: el resultado es el de la configuración por defecto. La salida real con ${unsimulated.length > 1 ? 'estas opciones' : 'esta opción'} está en la lección.`,
            'warning',
          ),
        ]
      : []
    const compression = compressionOptions(ctx.vfs)
    if (compression?.unsupported.length)
      notice.push(
        out(
          `(Simulación) De compression() solo se simulan algorithms ('gzip' y 'brotliCompress') y threshold; se ignora: ${compression.unsupported.join(', ')}.`,
          'warning',
        ),
      )
    if (build.compressionApproximate)
      notice.push(
        out(
          '(Simulación) Algún tamaño .gz o .br es aproximado: ese contenido no se ha medido con el compresor real.',
          'warning',
        ),
      )
    const lines = formatBuildOutput(build, duration).map((t) => out(t, toneFor(t)))
    let vfs = remove(ctx.vfs, 'dist')
    if (build.ok)
      for (const [path, entry] of Object.entries({ ...build.dist, ...build.rootFiles })) {
        vfs = writeFile(vfs, path, entry)
      }
    return result({ ...ctx, vfs }, [...header, ...notice, ...lines], {
      events: build.events,
      build,
      exitCode: build.ok ? undefined : 1,
      session: { ...ctx.session, buildMode: build.ok ? buildMode : ctx.session.buildMode },
    })
  }

  // preview: sirve dist/ con la base del build
  if (!hasDist(ctx.vfs)) {
    return result(
      ctx,
      [
        ...header,
        out(
          'No hay carpeta dist/: preview sirve el resultado del build. Ejecuta antes npm run build.',
          'warning',
        ),
      ],
      { recognized: false },
    )
  }
  const mode = cli.mode ?? ctx.session.buildMode ?? 'production'
  const base = configBase(ctx.vfs, 'build', mode)
  const port = previewPort(ctx.vfs)
  return result(
    ctx,
    [
      ...header,
      out(`  ➜  Local:   http://localhost:${port}${base === './' ? '/' : base}`, 'accent'),
      out('  ➜  Network: use --host to expose', 'muted'),
    ],
    {
      session: { ...ctx.session, server: { kind: 'preview', port, mode } },
      events: previewRequests(ctx.vfs, base),
    },
  )
}

/**
 * Con el servidor de desarrollo en marcha, guardar vite.config.js lo reinicia
 * (salida real de Vite 8.4.1, 6 dic 2026): el puerto y la base nuevos se aplican al momento.
 */
export function devConfigRestart(
  vfs: ProjectSnapshot,
  session: TerminalSession,
  now = new Date(),
  previous?: ProjectSnapshot,
): { lines: TermLine[]; session: TerminalSession } | null {
  if (session.server?.kind !== 'dev') return null
  const time = now.toTimeString().slice(0, 8)
  const mode = session.server.mode ?? 'development'
  const port = serverPort(vfs)
  const base = configBase(vfs, 'serve', mode)
  return {
    lines: [
      out(`${time} [vite] vite.config.js changed, restarting server...`, 'muted'),
      ...restartLogs(vfs, previous).map((t) => out(t)),
      out(`${time} [vite] server restarted.`, 'success'),
      out(''),
      out(`  ➜  Local:   http://localhost:${port}${base === './' ? '/' : base}`, 'accent'),
      out('  ➜  Network: use --host to expose', 'muted'),
    ],
    session: { ...session, server: { ...session.server, port } },
  }
}

/** console.log de los plugins de vite.config.js al arrancar npm run dev (antes de «ready in») */
function devStartLogs(vfs: ProjectSnapshot): string[] {
  const plugins = inlinePlugins(vfs)
  return (['config', 'configResolved', 'configureServer', 'buildStart'] as const).flatMap((h) =>
    hookLogs(vfs, 'serve', h, plugins),
  )
}

/**
 * Al reiniciar (Vite 8.4.1 real): config, configResolved y configureServer del plugin nuevo,
 * closeBundle del anterior dos veces (se cierra el servidor viejo) y buildStart del nuevo.
 */
function restartLogs(vfs: ProjectSnapshot, previous?: ProjectSnapshot): string[] {
  const now = inlinePlugins(vfs)
  const before = previous ? hookLogs(previous, 'serve', 'closeBundle') : []
  return [
    ...(['config', 'configResolved', 'configureServer'] as const).flatMap((h) =>
      hookLogs(vfs, 'serve', h, now),
    ),
    ...before,
    ...before,
    ...hookLogs(vfs, 'serve', 'buildStart', now),
  ]
}

/* ---------------- Fase 13: ESLint, Prettier, Husky y lint-staged ---------------- */

const projectRoot = (ctx: CommandContext) => `~/${ctx.session.projectName ?? DEFAULT_PROJECT_NAME}`

const qualityTone = (t: string): LineTone =>
  /^\s+\d+:\d+\s+error/.test(t) ||
  t.startsWith('✖') ||
  t.startsWith('Oops') ||
  t.startsWith('Error')
    ? 'error'
    : t.startsWith('[warn]') || t.startsWith('[error]')
      ? 'warning'
      : t.startsWith('✔') || t.startsWith('All matched')
        ? 'success'
        : t.startsWith('⋯') || t.startsWith('↓') || t.startsWith('→')
          ? 'muted'
          : 'normal'

/** eslint, prettier, husky y lint-staged (desde npx o desde un script de npm) */
function runQualityTool(
  args: string[],
  ctx: CommandContext,
  header: TermLine[],
): CommandResult | null {
  const [bin, ...rest] = args
  const positional = rest.filter((a, i) => !a.startsWith('-') && rest[i - 1] !== '--max-warnings')
  const flag = (...names: string[]) => rest.some((a) => names.includes(a))

  if (bin === 'eslint') {
    const run = runEslint(ctx.vfs, positional.length ? positional : ['.'])
    const lines = formatEslint(run, projectRoot(ctx)).map((t) => out(t, qualityTone(t)))
    const note =
      run.kind === 'done' && flag('--fix') && run.problems.length > 0
        ? [out('(Estos errores no tienen arreglo automático: --fix no los toca.)', 'muted')]
        : []
    return result(ctx, [...header, ...lines, ...note], {
      exitCode: !lintFailed(run) ? undefined : run.kind === 'done' ? 1 : 2,
    })
  }

  if (bin === 'prettier') {
    if (positional.length === 0) {
      return result(
        ctx,
        [
          ...header,
          out('Indica qué archivos: npx prettier --check . o npx prettier --write .', 'warning'),
        ],
        { recognized: false, exitCode: 2 },
      )
    }
    const run = runPrettier(ctx.vfs, positional)
    if (run.configError) {
      return result(
        ctx,
        [
          ...header,
          out(`[error] Invalid configuration for file ".prettierrc":`, 'error'),
          out(`[error] ${run.configError}`, 'error'),
        ],
        { exitCode: 2 },
      )
    }
    const approximate = run.files.some((f) => !f.exact)
      ? [
          out(
            '(Simulación) Algún archivo no está entre los ejemplos capturados con Prettier real: su formato es aproximado.',
            'muted',
          ),
        ]
      : []
    const missing = run.missing.length > 0 ? 2 : undefined
    if (flag('--write', '-w')) {
      return result(
        { ...ctx, vfs: applyWrite(ctx.vfs, run) },
        [...header, ...formatWrite(run).map((t) => out(t, qualityTone(t))), ...approximate],
        { exitCode: missing },
      )
    }
    if (flag('--check', '-c', '--list-different', '-l')) {
      const bad = run.files.some((f) => f.changed)
      const lines = flag('--check', '-c')
        ? formatCheck(run)
        : run.files.filter((f) => f.changed).map((f) => f.path)
      return result(ctx, [...header, ...lines.map((t) => out(t, qualityTone(t))), ...approximate], {
        exitCode: missing ?? (bad ? 1 : undefined),
      })
    }
    // Sin --check ni --write, Prettier escribe el resultado en la terminal
    const text = run.files.map((f) => f.output.replace(/\n$/, '')).join('\n')
    return result(ctx, [...header, ...text.split('\n').map((t) => out(t)), ...approximate], {
      exitCode: missing,
    })
  }

  if (bin === 'husky') {
    if (positional[0] === 'init') {
      const r = huskyInit(ctx.vfs)
      return result({ ...ctx, vfs: r.vfs }, [...header, ...r.lines.map((t) => out(t, 'error'))], {
        exitCode: r.ok ? undefined : 1,
      })
    }
    return result({ ...ctx, vfs: huskySetup(ctx.vfs) }, header)
  }

  if (bin === 'lint-staged') {
    const r = runLintStaged(ctx.vfs, projectRoot(ctx))
    return result(
      { ...ctx, vfs: r.vfs },
      [...header, ...r.lines.map((t) => out(t, qualityTone(t)))],
      {
        exitCode: r.ok ? undefined : 1,
      },
    )
  }
  return null
}

/** Una línea de .husky/pre-commit */
function runHookCommand(line: string, n: number, ctx: CommandContext): CommandResult {
  const argv = tokenize(line)
  const [cmd, sub, name] = argv
  if (cmd === 'npm' && (sub === 'test' || sub === 't' || (sub === 'run' && name))) {
    const script = sub === 'run' ? name! : 'test'
    if (!(script in scripts(ctx.vfs))) {
      return result(
        ctx,
        [
          `npm error Missing script: "${script}"`,
          'npm error',
          'npm error To see a list of scripts, run:',
          'npm error   npm run',
          'npm error A complete log of this run can be found in: ~/.npm/_logs/…-debug-0.log',
        ].map((t) => out(t, 'error')),
        { exitCode: 1 },
      )
    }
  }
  const r = runCommand(line, { ...ctx, session: { ...ctx.session, server: null } })
  if (!r.recognized && r.exitCode === undefined) {
    return result(ctx, [out(`.husky/pre-commit: line ${n}: ${cmd}: command not found`, 'error')], {
      exitCode: 127,
    })
  }
  // El hook no deja servidores en marcha ni limpia la terminal
  return { ...r, session: ctx.session, clear: false }
}

/**
 * git commit con un hook pre-commit de Husky: antes del commit se ejecutan las órdenes de
 * .husky/pre-commit; si una falla, Husky lo dice y el commit no se hace (salida real de
 * Husky 9.1.7). Con --no-verify (-n) Git se salta el hook.
 */
function commitWithHook(argv: string[], input: string, ctx: CommandContext): CommandResult | null {
  if (argv.includes('--no-verify') || argv.includes('-n')) return null
  if (!/\s-m\s*\S/.test(` ${input}`)) return null
  const commands = preCommitCommands(ctx.vfs)
  if (!commands) return null
  const lines: TermLine[] = []
  let hookCtx = ctx
  const all = (readText(ctx.vfs, '.husky/pre-commit') ?? '').split(/\r?\n/)
  for (const command of commands) {
    const r = runHookCommand(command, all.findIndex((l) => l.trim() === command) + 1, hookCtx)
    lines.push(...r.lines)
    hookCtx = { ...hookCtx, vfs: r.vfs }
    if (r.exitCode) {
      lines.push(out(`husky - pre-commit script failed (code ${r.exitCode})`, 'error'))
      if (r.exitCode === 127) {
        lines.push(out('husky - command not found in PATH=node_modules/.bin:…', 'error'))
      }
      return result({ ...ctx, vfs: hookCtx.vfs }, lines, { exitCode: 1 })
    }
  }
  const g = runGit(
    argv.slice(1),
    input,
    hookCtx.vfs,
    ctx.session.projectName ?? DEFAULT_PROJECT_NAME,
  )
  return result({ ...ctx, vfs: g.vfs }, [...lines, ...g.lines.map((l) => out(l.text, l.tone))], {
    recognized: g.ok,
    exitCode: g.ok ? undefined : 1,
  })
}
