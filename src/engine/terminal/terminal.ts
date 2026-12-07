/**
 * Terminal simulada. No ejecuta nada real: cada comando admitido tiene una salida
 * determinista (copiada de una ejecución real, ver content/realOutputs.ts) y un efecto
 * sobre el proyecto virtual. Un comando desconocido muestra ayuda, nunca un error técnico.
 */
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
  const names = args.filter((a) => !a.startsWith('-'))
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
  const outcome = npmInstallPackages(ctx.vfs, names, dev)
  const name = ctx.session.projectName ?? DEFAULT_PROJECT_NAME
  const vfs = writeText(outcome.vfs, 'package-lock.json', packageLockStub(name))
  return result({ ...ctx, vfs }, [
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
  return runCli(tokenize(command), ctx, header, script)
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
  return runCli(args, ctx, [], null)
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
    return result(ctx, [...header, ...lines.map((l) => out(l.text, l.tone)), ...note])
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
    const lines = formatBuildOutput(build, duration).map((t) => out(t, toneFor(t)))
    let vfs = remove(ctx.vfs, 'dist')
    if (build.ok)
      for (const [path, entry] of Object.entries({ ...build.dist, ...build.rootFiles })) {
        vfs = writeFile(vfs, path, entry)
      }
    return result({ ...ctx, vfs }, [...header, ...notice, ...lines], {
      events: build.events,
      build,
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
