/**
 * Git simulado para la fase 4. Las salidas imitan las de git 2.38 capturadas el 5 dic 2026
 * en un proyecto real (ver content/realOutputs.ts para la versión). No hay red: `git push`
 * a GitHub se simula.
 *
 * El estado del repositorio se guarda dentro del propio proyecto virtual, en `.git/state.json`
 * (oculto en el árbol), así viaja con las instantáneas de las lecciones.
 */
import type { FileEntry, ProjectSnapshot } from '../types'
import { lineDiff } from '../vfs/diff'
import { isDir, normalizePath, readText, remove, writeFile, writeText } from '../vfs/vfs'

export const GIT_STATE_PATH = '.git/state.json'

/** Rutas internas de git que no se muestran al alumno */
export function isGitInternal(path: string): boolean {
  return path === '.git' || path.startsWith('.git/')
}

export interface GitCommit {
  id: string
  message: string
  parent: string | null
  /** Archivos del commit (ruta → contenido) */
  tree: ProjectSnapshot
}

export interface GitState {
  branch: string
  heads: Record<string, string | null>
  commits: GitCommit[]
  /** Área de preparación (lo que entrará en el próximo commit) */
  index: ProjectSnapshot
  remote: string | null
  /** Rama → último commit subido al remoto */
  pushed: Record<string, string>
  /** Rama local → rama remota que sigue */
  upstream: Record<string, string>
  /** core.hooksPath (Husky lo pone en .husky/_) */
  hooksPath?: string
}

export interface GitLine {
  text: string
  tone?: 'normal' | 'muted' | 'success' | 'error' | 'warning' | 'accent'
}

export interface GitResult {
  vfs: ProjectSnapshot
  lines: GitLine[]
  ok: boolean
}

export function readGitState(vfs: ProjectSnapshot): GitState | null {
  const raw = readText(vfs, GIT_STATE_PATH)
  if (raw === undefined) return null
  try {
    return JSON.parse(raw) as GitState
  } catch {
    return null
  }
}

function writeGitState(vfs: ProjectSnapshot, state: GitState): ProjectSnapshot {
  return writeText(vfs, GIT_STATE_PATH, JSON.stringify(state))
}

/** Identificador corto en hexadecimal, determinista (como los 7 caracteres de git log --oneline) */
export function commitId(seed: string): string {
  let h = 0x811c9dc5
  let g = 0x1b873593
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i)
    h = Math.imul(h ^ c, 0x01000193)
    g = Math.imul(g ^ c, 0x5bd1e995)
  }
  return ((h >>> 0).toString(16).padStart(8, '0') + (g >>> 0).toString(16)).slice(0, 7)
}

/* ---------------- .gitignore ---------------- */

function globToRegExp(glob: string): RegExp {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]')
  return new RegExp(`^${escaped}$`)
}

/** ¿Ignora .gitignore esta ruta? Admite lo que usa la plantilla: nombres, comodines y carpeta/* */
export function isIgnored(vfs: ProjectSnapshot, path: string): boolean {
  if (matchesIgnoreFile(readText(vfs, '.gitignore') ?? '', path)) return true
  // .gitignore de las subcarpetas (Husky deja uno con * en .husky/_)
  const parts = path.split('/')
  for (let i = 1; i < parts.length; i++) {
    const dir = parts.slice(0, i).join('/')
    const rules = readText(vfs, `${dir}/.gitignore`)
    if (rules !== undefined && matchesIgnoreFile(rules, parts.slice(i).join('/'))) return true
  }
  return false
}

/** ¿Ignoran estas reglas (formato .gitignore, también el de .prettierignore) la ruta? */
export function matchesIgnoreFile(text: string, path: string): boolean {
  const rules = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
  let ignored = false
  const parts = path.split('/')
  for (const rule of rules) {
    const negate = rule.startsWith('!')
    const pattern = (negate ? rule.slice(1) : rule).replace(/^\//, '').replace(/\/$/, '')
    let hit: boolean
    if (pattern.includes('/')) {
      const re = globToRegExp(pattern)
      hit = parts.some((_, i) => re.test(parts.slice(0, i + 1).join('/')))
    } else {
      const re = globToRegExp(pattern)
      hit = parts.some((p) => re.test(p))
    }
    if (hit) ignored = !negate
  }
  return ignored
}

/** Archivos que git ve en la carpeta de trabajo (sin .git, sin ignorados y sin carpetas vacías) */
export function workingTree(vfs: ProjectSnapshot): ProjectSnapshot {
  const tree: ProjectSnapshot = {}
  for (const [path, entry] of Object.entries(vfs)) {
    if (entry.kind === 'dir' || isGitInternal(path) || isIgnored(vfs, path)) continue
    tree[path] = entry
  }
  return tree
}

const same = (a: FileEntry | undefined, b: FileEntry | undefined) =>
  JSON.stringify(a) === JSON.stringify(b)

function headTree(state: GitState): ProjectSnapshot {
  const id = state.heads[state.branch]
  return state.commits.find((c) => c.id === id)?.tree ?? {}
}

export interface GitStatus {
  staged: { path: string; kind: 'new file' | 'modified' | 'deleted' }[]
  unstaged: { path: string; kind: 'modified' | 'deleted' }[]
  untracked: string[]
}

export function gitStatus(vfs: ProjectSnapshot, state: GitState): GitStatus {
  const head = headTree(state)
  const work = workingTree(vfs)
  const index = state.index
  const staged: GitStatus['staged'] = []
  const unstaged: GitStatus['unstaged'] = []
  const untracked: string[] = []
  const all = new Set([...Object.keys(head), ...Object.keys(index), ...Object.keys(work)])
  for (const path of [...all].sort()) {
    if (path in index && !same(head[path], index[path]))
      staged.push({ path, kind: path in head ? 'modified' : 'new file' })
    if (path in head && !(path in index)) staged.push({ path, kind: 'deleted' })
    if (path in index && !(path in work)) unstaged.push({ path, kind: 'deleted' })
    else if (path in index && !same(index[path], work[path]))
      unstaged.push({ path, kind: 'modified' })
    if (!(path in index) && path in work) untracked.push(path)
  }
  return { staged, unstaged, untracked }
}

/** Agrupa los archivos sin seguimiento por su primera carpeta, como hace git status */
function untrackedSummary(state: GitState, untracked: string[]): string[] {
  const tracked = Object.keys(state.index)
  const out = new Set<string>()
  for (const path of untracked) {
    const parts = path.split('/')
    // La carpeta más alta que no tiene nada en seguimiento se muestra entera
    let shown = path
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/')
      if (!tracked.some((t) => t.startsWith(`${dir}/`))) {
        shown = `${dir}/`
        break
      }
    }
    out.add(shown)
  }
  return [...out]
}

/* ---------------- Comandos ---------------- */

const line = (text: string, tone?: GitLine['tone']): GitLine => ({ text, tone })
const fail = (vfs: ProjectSnapshot, ...lines: GitLine[]): GitResult => ({ vfs, lines, ok: false })

/** Extrae el mensaje de -m "..." respetando las comillas */
function commitMessage(input: string): string | null {
  const m = /\s-m\s*(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(input)
  if (!m) return null
  return (m[1] ?? m[2] ?? m[3] ?? '').trim()
}

function countChanges(before: ProjectSnapshot, after: ProjectSnapshot) {
  let insertions = 0
  let deletions = 0
  const files: string[] = []
  const created: string[] = []
  const all = new Set([...Object.keys(before), ...Object.keys(after)])
  for (const path of [...all].sort()) {
    const a = before[path]
    const b = after[path]
    if (same(a, b)) continue
    files.push(path)
    if (!a) created.push(path)
    const ta = a?.kind === 'text' ? a.content : ''
    const tb = b?.kind === 'text' ? b.content : ''
    for (const c of lineDiff(ta.replace(/\n$/, ''), tb.replace(/\n$/, ''))) {
      if (c.type === 'add') insertions++
      else if (c.type === 'remove') deletions++
    }
  }
  return { files, created, insertions, deletions }
}

function changeSummary(c: ReturnType<typeof countChanges>): string {
  const parts = [` ${c.files.length} file${c.files.length === 1 ? '' : 's'} changed`]
  if (c.insertions) parts.push(` ${c.insertions} insertion${c.insertions === 1 ? '' : 's'}(+)`)
  if (c.deletions) parts.push(` ${c.deletions} deletion${c.deletions === 1 ? '' : 's'}(-)`)
  return parts.join(',')
}

/** Ejecuta `git <args>`. `input` es la línea completa (para leer el mensaje entre comillas). */
export function runGit(
  args: string[],
  input: string,
  vfs: ProjectSnapshot,
  projectName: string,
): GitResult {
  const [sub, ...rest] = args
  const state = readGitState(vfs)

  if (sub === 'init') {
    if (state) {
      return {
        vfs,
        ok: true,
        lines: [line(`Reinitialized existing Git repository in ~/${projectName}/.git/`)],
      }
    }
    const fresh: GitState = {
      branch: 'master',
      heads: { master: null },
      commits: [],
      index: {},
      remote: null,
      pushed: {},
      upstream: {},
    }
    return {
      vfs: writeGitState(vfs, fresh),
      ok: true,
      lines: [
        line(`Initialized empty Git repository in ~/${projectName}/.git/`, 'success'),
        line(
          "hint: Using 'master' as the name for the initial branch. This default branch name",
          'warning',
        ),
        line(
          'hint: is subject to change. To configure the initial branch name to use in all',
          'warning',
        ),
        line('hint: of your new repositories, which will suppress this warning, call:', 'warning'),
        line('hint: ', 'warning'),
        line('hint: \tgit config --global init.defaultBranch <name>', 'warning'),
        line('hint: ', 'warning'),
        line("hint: Names commonly chosen instead of 'master' are 'main', 'trunk' and", 'warning'),
        line(
          "hint: 'development'. The just-created branch can be renamed via this command:",
          'warning',
        ),
        line('hint: ', 'warning'),
        line('hint: \tgit branch -m <name>', 'warning'),
      ],
    }
  }

  if (!state) {
    return fail(
      vfs,
      line('fatal: not a git repository (or any of the parent directories): .git', 'error'),
      line('Esta carpeta todavía no es un repositorio. Créalo con: git init', 'muted'),
    )
  }

  const save = (next: GitState, lines: GitLine[], files = vfs): GitResult => ({
    vfs: writeGitState(files, next),
    lines,
    ok: true,
  })

  switch (sub) {
    case 'status': {
      const st = gitStatus(vfs, state)
      const head = state.heads[state.branch]
      const lines: GitLine[] = [line(`On branch ${state.branch}`)]
      const up = state.upstream[state.branch]
      if (up && head) {
        lines.push(
          line(
            state.pushed[state.branch] === head
              ? `Your branch is up to date with '${up}'.`
              : `Your branch is ahead of '${up}' by ${aheadCount(state, head, state.pushed[state.branch])} commit(s).`,
          ),
        )
      }
      if (!head) lines.push(line(''), line('No commits yet'))
      if (st.staged.length) {
        lines.push(
          line(''),
          line('Changes to be committed:'),
          line(
            head
              ? '  (use "git restore --staged <file>..." to unstage)'
              : '  (use "git rm --cached <file>..." to unstage)',
            'muted',
          ),
          ...st.staged.map((s) => line(`\t${`${s.kind}:`.padEnd(12)}${s.path}`, 'success')),
        )
      }
      if (st.unstaged.length) {
        lines.push(
          line(''),
          line('Changes not staged for commit:'),
          line('  (use "git add <file>..." to update what will be committed)', 'muted'),
          line('  (use "git restore <file>..." to discard changes in working directory)', 'muted'),
          ...st.unstaged.map((s) => line(`\t${`${s.kind}:`.padEnd(12)}${s.path}`, 'error')),
        )
      }
      if (st.untracked.length) {
        lines.push(
          line(''),
          line('Untracked files:'),
          line('  (use "git add <file>..." to include in what will be committed)', 'muted'),
          ...untrackedSummary(state, st.untracked).map((p) => line(`\t${p}`, 'error')),
        )
      }
      lines.push(line(''))
      if (!st.staged.length && !st.unstaged.length && !st.untracked.length) {
        lines.push(line('nothing to commit, working tree clean'))
      } else if (!st.staged.length && !st.unstaged.length) {
        lines.push(
          line('nothing added to commit but untracked files present (use "git add" to track)'),
        )
      } else if (!st.staged.length) {
        lines.push(line('no changes added to commit (use "git add" and/or "git commit -a")'))
      }
      return { vfs, lines, ok: true }
    }

    case 'add': {
      const targets = rest.filter((a) => !a.startsWith('-') || a === '-A' || a === '--all')
      if (targets.length === 0) {
        return fail(
          vfs,
          line('Nothing specified, nothing added.', 'warning'),
          line("hint: Maybe you wanted to say 'git add .'?", 'warning'),
        )
      }
      const work = workingTree(vfs)
      const index = { ...state.index }
      for (const raw of targets) {
        const all = raw === '.' || raw === '-A' || raw === '--all'
        const t = normalizePath(raw)
        const matches = (p: string) => all || p === t || p.startsWith(`${t}/`)
        const known = Object.keys(work).some(matches) || Object.keys(index).some(matches)
        if (!known) {
          if (!all && isIgnored(vfs, t)) {
            return fail(
              vfs,
              line('The following paths are ignored by one of your .gitignore files:', 'warning'),
              line(t, 'warning'),
            )
          }
          return fail(vfs, line(`fatal: pathspec '${raw}' did not match any files`, 'error'))
        }
        for (const p of Object.keys(index)) if (matches(p) && !(p in work)) delete index[p]
        for (const [p, e] of Object.entries(work)) if (matches(p)) index[p] = e
      }
      return save({ ...state, index }, [])
    }

    case 'commit': {
      const message = commitMessage(input)
      if (message === null || message === '') {
        return fail(
          vfs,
          line('En esta terminal no se abre un editor: escribe el mensaje con -m.', 'warning'),
          line('Por ejemplo: git commit -m "feat: añade el menú"', 'muted'),
        )
      }
      const head = headTree(state)
      const st = gitStatus(vfs, state)
      if (st.staged.length === 0) {
        const lines: GitLine[] = [line(`On branch ${state.branch}`)]
        if (st.unstaged.length || st.untracked.length) {
          lines.push(
            line(
              st.unstaged.length
                ? 'no changes added to commit (use "git add" and/or "git commit -a")'
                : 'nothing added to commit but untracked files present (use "git add" to track)',
            ),
          )
        } else lines.push(line('nothing to commit, working tree clean'))
        return fail(vfs, ...lines)
      }
      const parent = state.heads[state.branch] ?? null
      const id = commitId(
        `${parent}|${message}|${JSON.stringify(state.index)}|${state.commits.length}`,
      )
      const commit: GitCommit = { id, message, parent, tree: { ...state.index } }
      const changes = countChanges(head, commit.tree)
      return save(
        {
          ...state,
          commits: [...state.commits, commit],
          heads: { ...state.heads, [state.branch]: id },
        },
        [
          line(`[${state.branch}${parent ? '' : ' (root-commit)'} ${id}] ${message}`, 'success'),
          line(changeSummary(changes)),
          ...changes.created.map((p) => line(` create mode 100644 ${p}`, 'muted')),
        ],
      )
    }

    case 'log': {
      const lines: GitLine[] = []
      let id = state.heads[state.branch] ?? null
      if (!id) {
        return fail(
          vfs,
          line(
            `fatal: your current branch '${state.branch}' does not have any commits yet`,
            'error',
          ),
        )
      }
      let first = true
      while (id) {
        const c = state.commits.find((x) => x.id === id)
        if (!c) break
        const refs = first
          ? ` (HEAD -> ${state.branch}${Object.entries(state.pushed).some(([b, p]) => p === c.id && b === state.branch) ? `, origin/${state.branch}` : ''})`
          : ''
        lines.push(line(`${c.id}${refs} ${c.message}`, first ? 'accent' : 'normal'))
        first = false
        id = c.parent
      }
      if (!rest.includes('--oneline')) {
        lines.push(line('(Simulación: se muestra el formato de git log --oneline.)', 'muted'))
      }
      return { vfs, lines, ok: true }
    }

    case 'branch': {
      if (rest.length === 0) {
        const names = Object.keys(state.heads).sort()
        return {
          vfs,
          ok: true,
          lines: names.map((n) =>
            line(
              n === state.branch ? `* ${n}` : `  ${n}`,
              n === state.branch ? 'success' : 'normal',
            ),
          ),
        }
      }
      if (rest[0] === '-m' || rest[0] === '-M') {
        const target = rest[2] ?? rest[1]
        const source = rest[2] ? rest[1]! : state.branch
        if (!target) return fail(vfs, line('fatal: branch name required', 'error'))
        if (!(source in state.heads))
          return fail(vfs, line(`error: refname refs/heads/${source} not found`, 'error'))
        const heads = { ...state.heads }
        heads[target] = heads[source] ?? null
        if (target !== source) delete heads[source]
        return save(
          { ...state, heads, branch: state.branch === source ? target : state.branch },
          [],
        )
      }
      const name = rest[0]!
      if (name in state.heads)
        return fail(vfs, line(`fatal: a branch named '${name}' already exists`, 'error'))
      if (!state.heads[state.branch])
        return fail(vfs, line(`fatal: not a valid object name: '${state.branch}'`, 'error'))
      return save({ ...state, heads: { ...state.heads, [name]: state.heads[state.branch]! } }, [])
    }

    case 'switch':
    case 'checkout': {
      const create = rest[0] === '-c' || rest[0] === '-b'
      const name = create ? rest[1] : rest[0]
      if (!name) return fail(vfs, line('fatal: missing branch or commit argument', 'error'))
      if (create) {
        if (name in state.heads)
          return fail(vfs, line(`fatal: a branch named '${name}' already exists`, 'error'))
        return save(
          {
            ...state,
            heads: { ...state.heads, [name]: state.heads[state.branch] ?? null },
            branch: name,
          },
          [line(`Switched to a new branch '${name}'`, 'success')],
        )
      }
      if (!(name in state.heads)) {
        return fail(
          vfs,
          line(`fatal: invalid reference: ${name}`, 'error'),
          line(`Para crear la rama y cambiarte a ella: git switch -c ${name}`, 'muted'),
        )
      }
      if (name === state.branch) return { vfs, ok: true, lines: [line(`Already on '${name}'`)] }
      const st = gitStatus(vfs, state)
      if (st.staged.length || st.unstaged.length) {
        return fail(
          vfs,
          line(
            'error: Your local changes to the following files would be overwritten by checkout:',
            'error',
          ),
          ...[...st.staged, ...st.unstaged].map((s) => line(`\t${s.path}`, 'error')),
          line('Please commit your changes or stash them before you switch branches.', 'error'),
        )
      }
      const from = headTree(state)
      const target = state.commits.find((c) => c.id === state.heads[name])?.tree ?? {}
      let files = vfs
      for (const p of Object.keys(from)) if (!(p in target)) files = remove(files, p)
      for (const [p, e] of Object.entries(target)) files = writeFile(files, p, e)
      const up = state.upstream[name]
      return save(
        { ...state, branch: name, index: { ...target } },
        [
          line(`Switched to branch '${name}'`, 'success'),
          ...(up && state.pushed[name] === state.heads[name]
            ? [line(`Your branch is up to date with '${up}'.`)]
            : []),
        ],
        files,
      )
    }

    case 'merge': {
      const name = rest[0]
      if (!name || !(name in state.heads))
        return fail(vfs, line(`merge: ${name ?? ''} - not something we can merge`, 'error'))
      const ours = state.heads[state.branch] ?? null
      const theirs = state.heads[name] ?? null
      if (!theirs || theirs === ours || isAncestor(state, theirs, ours))
        return { vfs, ok: true, lines: [line('Already up to date.')] }
      if (!isAncestor(state, ours, theirs)) {
        return fail(
          vfs,
          line(
            'Las dos ramas tienen commits distintos. En esta simulación solo se admite la fusión rápida (fast-forward).',
            'warning',
          ),
        )
      }
      const from = headTree(state)
      const target = state.commits.find((c) => c.id === theirs)!.tree
      let files = vfs
      for (const p of Object.keys(from)) if (!(p in target)) files = remove(files, p)
      for (const [p, e] of Object.entries(target)) files = writeFile(files, p, e)
      const changes = countChanges(from, target)
      return save(
        { ...state, heads: { ...state.heads, [state.branch]: theirs }, index: { ...target } },
        [
          line(`Updating ${ours}..${theirs}`),
          line('Fast-forward'),
          ...changes.files.map((p) => line(` ${p}`)),
          line(changeSummary(changes)),
        ],
        files,
      )
    }

    case 'remote': {
      if (rest[0] === 'add') {
        const [, name, url] = rest
        if (!name || !url) return fail(vfs, line('usage: git remote add <name> <url>', 'error'))
        if (state.remote) return fail(vfs, line(`error: remote ${name} already exists.`, 'error'))
        return save({ ...state, remote: url }, [])
      }
      if (rest[0] === '-v') {
        return {
          vfs,
          ok: true,
          lines: state.remote
            ? [line(`origin\t${state.remote} (fetch)`), line(`origin\t${state.remote} (push)`)]
            : [],
        }
      }
      return { vfs, ok: true, lines: state.remote ? [line('origin')] : [] }
    }

    case 'push': {
      if (!state.remote) {
        return fail(
          vfs,
          line("fatal: 'origin' does not appear to be a git repository", 'error'),
          line('fatal: Could not read from remote repository.', 'error'),
          line('Añade antes el remoto: git remote add origin <url>', 'muted'),
        )
      }
      const setUpstream = rest.includes('-u') || rest.includes('--set-upstream')
      const positional = rest.filter((a) => !a.startsWith('-'))
      const branch = positional[1] ?? (positional.length === 0 ? state.branch : undefined)
      if (!branch)
        return fail(vfs, line('fatal: especifica la rama: git push origin main', 'error'))
      if (positional.length === 0 && !state.upstream[branch]) {
        return fail(
          vfs,
          line(`fatal: The current branch ${branch} has no upstream branch.`, 'error'),
          line('To push the current branch and set the remote as upstream, use', 'error'),
          line(''),
          line(`    git push --set-upstream origin ${branch}`, 'error'),
        )
      }
      const head = state.heads[branch]
      if (!head) {
        return fail(vfs, line(`error: src refspec ${branch} does not match any`, 'error'))
      }
      const before = state.pushed[branch]
      if (before === head) return { vfs, ok: true, lines: [line('Everything up-to-date')] }
      const upstream = setUpstream
        ? { ...state.upstream, [branch]: `origin/${branch}` }
        : state.upstream
      return save({ ...state, pushed: { ...state.pushed, [branch]: head }, upstream }, [
        ...(setUpstream ? [line(`branch '${branch}' set up to track 'origin/${branch}'.`)] : []),
        line(`To ${state.remote}`),
        line(
          before
            ? `   ${before}..${head}  ${branch} -> ${branch}`
            : ` * [new branch]      ${branch} -> ${branch}`,
          'success',
        ),
        line('(Simulación: no se ha enviado nada a internet.)', 'muted'),
      ])
    }
  }

  return fail(
    vfs,
    line(`git: '${sub ?? ''}' no está en esta simulación.`, 'warning'),
    line(
      'Disponibles: init, status, add, commit, log, branch, switch, checkout, merge, remote, push.',
      'muted',
    ),
  )
}

function isAncestor(state: GitState, ancestor: string | null, of: string | null): boolean {
  if (!ancestor) return true
  let id = of
  while (id) {
    if (id === ancestor) return true
    id = state.commits.find((c) => c.id === id)?.parent ?? null
  }
  return false
}

function aheadCount(state: GitState, head: string, pushed: string | undefined): number {
  let n = 0
  let id: string | null = head
  while (id && id !== pushed) {
    n++
    id = state.commits.find((c) => c.id === id)?.parent ?? null
  }
  return n
}

export interface PublishState {
  branch: string
  /** Archivos con cambios sin guardar en un commit (preparados, modificados o nuevos) */
  pending: string[]
  /** Commits de la rama actual que todavía no están en GitHub (el más reciente primero) */
  unpushed: { id: string; message: string }[]
  /** Último commit de main en GitHub: el que publica el workflow */
  published: GitCommit | null
}

/** Lo que falta por guardar y subir, y lo que hay en GitHub (main). null sin repositorio */
export function publishState(vfs: ProjectSnapshot): PublishState | null {
  const state = readGitState(vfs)
  if (!state) return null
  const st = gitStatus(vfs, state)
  const pending = [
    ...new Set([...st.staged, ...st.unstaged].map((c) => c.path).concat(st.untracked)),
  ].sort()
  const unpushed: PublishState['unpushed'] = []
  let id: string | null = state.heads[state.branch] ?? null
  const pushed = state.pushed[state.branch]
  while (id && id !== pushed) {
    const c = state.commits.find((x) => x.id === id)
    if (!c) break
    unpushed.push({ id: c.id, message: c.message })
    id = c.parent
  }
  const published = state.commits.find((c) => c.id === state.pushed.main) ?? null
  return { branch: state.branch, pending, unpushed, published }
}

/** ¿Hay repositorio git en el proyecto? */
export function hasGitRepo(vfs: ProjectSnapshot): boolean {
  return isDir(vfs, '.git')
}
