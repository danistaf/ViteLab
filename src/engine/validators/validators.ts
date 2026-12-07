/**
 * Validadores de retos edit-file. Una lección los nombra con un id ("contains:color: red")
 * y el motor ejecuta la función registrada: nunca se evalúa código escrito en la lección.
 * Formato del id: "nombre" o "nombre:argumento".
 */
import { proChecklist } from '../checklist/checklist'
import { browserslistQuery, normalizeQuery, processCssModule } from '../css/pipeline'
import { inlinePlugins, visualizerOptions } from '../config/plugins'
import { configAliases, configBaseFor, serverProxy, type ViteCommand } from '../config/viteConfig'
import { buildModuleGraph } from '../simulator/graph'
import { runVitest } from '../test/vitest'
import type { ProjectSnapshot, ValidatorId } from '../types'
import { isDir, isFile, normalizePath, readText } from '../vfs/vfs'
import { checksBeforeBuild, simulateCi } from '../quality/ci'
import { eslintConfig, runEslint } from '../quality/eslint'
import { HUSKY_HOOKS_PATH } from '../quality/husky'
import { lintStagedConfig, stagedMatch } from '../quality/lintStaged'
import { prettierOptions, runPrettier } from '../quality/prettier'
import { gitStatus, publishState, readGitState } from '../terminal/git'
import { compressionOptions, EXTENSION } from '../perf/compression'
import { CONTRAST_MIN, perfChecks } from '../perf/lighthouse'

export interface ValidatorInput {
  /** Contenido actual del archivo del reto (undefined si no existe) */
  content: string | undefined
  /** Contenido del mismo archivo al empezar la lección */
  original: string | undefined
  vfs: ProjectSnapshot
}

export interface ValidatorResult {
  ok: boolean
  message?: string
}

export type Validator = (input: ValidatorInput, arg: string) => ValidatorResult

const squash = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()

export const VALIDATORS: Record<string, Validator> = {
  /** La lista de comprobación profesional (lección 58) está en verde. Argumento opcional: ids separados por comas */
  checklist: ({ vfs }, arg) => {
    const ids = arg ? arg.split(',').map((s) => s.trim()) : null
    const failing = proChecklist(vfs).filter((i) => !i.ok && (!ids || ids.includes(i.id)))
    return {
      ok: failing.length === 0,
      message: failing.map((i) => i.detail).join(' '),
    }
  },
  exists: ({ content }) => ({ ok: content !== undefined, message: 'El archivo no existe.' }),
  'not-empty': ({ content }) => ({ ok: !!content?.trim(), message: 'El archivo está vacío.' }),
  changed: ({ content, original }) => ({
    ok: content !== undefined && content !== original,
    message: 'Todavía no has cambiado el archivo.',
  }),
  /** Contiene el texto (sin distinguir mayúsculas ni espacios repetidos) */
  contains: ({ content }, arg) => ({
    ok: content !== undefined && squash(content).includes(squash(arg)),
    message: `Falta "${arg}".`,
  }),
  'not-contains': ({ content }, arg) => ({
    ok: content !== undefined && !squash(content).includes(squash(arg)),
    message: `Todavía aparece "${arg}".`,
  }),
  /** Coincide con una expresión regular (flags i y m) */
  matches: ({ content }, arg) => {
    const message = 'El archivo no tiene todavía el cambio pedido.'
    try {
      return { ok: content !== undefined && new RegExp(arg, 'im').test(content), message }
    } catch {
      return { ok: false, message }
    }
  },
  /** No coincide con la expresión regular (flags i y m) */
  'not-matches': ({ content }, arg) => {
    try {
      return {
        ok: content !== undefined && !new RegExp(arg, 'im').test(content),
        message: 'Todavía queda algo que hay que cambiar en el archivo.',
      }
    } catch {
      return { ok: false, message: 'Validador mal escrito.' }
    }
  },
  /** Estructura del proyecto: rutas que deben existir o no */
  'file-exists': ({ vfs }, arg) => ({ ok: isFile(vfs, arg), message: `Falta el archivo ${arg}.` }),
  'file-missing': ({ vfs }, arg) => ({
    ok: !isFile(vfs, arg) && !isDir(vfs, arg),
    message: `Todavía existe ${arg}.`,
  }),
  'dir-exists': ({ vfs }, arg) => ({ ok: isDir(vfs, arg), message: `Falta la carpeta ${arg}/.` }),
  /** Ninguna ruta de index.html, del JS o del CSS apunta a un archivo que no existe */
  'no-broken-refs': ({ vfs }) => {
    const broken = buildModuleGraph(vfs).broken
    return {
      ok: broken.length === 0,
      message: `Hay rutas que no existen: ${broken.map((b) => `${b.specifier} (en ${b.from})`).join(', ')}.`,
    }
  },
  /** El archivo se carga desde index.html (directa o indirectamente) */
  reachable: ({ vfs }, arg) => ({
    ok: buildModuleGraph(vfs).order.includes(normalizePath(arg)),
    message: `${arg} no se carga desde index.html.`,
  }),
  /** dist/index.html enlaza sus recursos bajo la base indicada (p. ej. /mi-web/) */
  'dist-base': ({ vfs }, arg) => {
    const html = readText(vfs, 'dist/index.html')
    if (html === undefined)
      return { ok: false, message: 'Todavía no hay dist/: ejecuta npm run build.' }
    const refs = [...html.matchAll(/\b(?:src|href)=["'](\/[^"']*)["']/g)].map((m) => m[1]!)
    return {
      ok: refs.length > 0 && refs.every((r) => r.startsWith(arg)),
      message: `dist/ no usa todavía la base ${arg}: vuelve a ejecutar npm run build después de cambiar vite.config.js.`,
    }
  },
  /** Otro archivo coincide con una expresión regular. Formato: "ruta::regex" */
  'file-matches': ({ vfs }, arg) => {
    const sep = arg.indexOf('::')
    const path = arg.slice(0, sep)
    const content = readText(vfs, path)
    const message =
      content === undefined
        ? `Falta el archivo ${path}.`
        : `${path} no tiene todavía el cambio pedido.`
    try {
      return {
        ok: content !== undefined && new RegExp(arg.slice(sep + 2), 'im').test(content),
        message,
      }
    } catch {
      return { ok: false, message }
    }
  },
  /** Otro archivo existe y no coincide con la expresión regular. Formato: "ruta::regex" */
  'file-not-matches': ({ vfs }, arg) => {
    const sep = arg.indexOf('::')
    const path = arg.slice(0, sep)
    const content = readText(vfs, path)
    try {
      return {
        ok: content !== undefined && !new RegExp(arg.slice(sep + 2), 'im').test(content),
        message:
          content === undefined
            ? `Falta el archivo ${path}.`
            : `Todavía queda en ${path} algo que hay que cambiar.`,
      }
    } catch {
      return { ok: false, message: 'Validador mal escrito.' }
    }
  },
  /** El paquete está en package.json y en node_modules/ */
  installed: ({ vfs }, arg) => {
    let declared: boolean
    try {
      const pkg = JSON.parse(readText(vfs, 'package.json') ?? '{}') as {
        dependencies?: Record<string, string>
        devDependencies?: Record<string, string>
      }
      declared = arg in { ...pkg.dependencies, ...pkg.devDependencies }
    } catch {
      declared = false
    }
    return {
      ok: declared && isDir(vfs, `node_modules/${arg}`),
      message: `Falta instalar ${arg}: npm install -D ${arg}`,
    }
  },
  /** El CSS que sirve el servidor de desarrollo (tras Sass y PostCSS) contiene el texto */
  'dev-css-contains': ({ vfs }, arg) => {
    const graph = buildModuleGraph(vfs)
    const sheets = graph.order.filter((p) => graph.nodes[p]?.kind === 'css')
    const results = sheets.map((p) => processCssModule(vfs, p))
    const error = results.find((r) => r.error)?.error
    if (error) return { ok: false, message: `El servidor da un error: ${error.split('\n').at(-1)}` }
    return {
      ok: results.some((r) => r.css.includes(arg)),
      message: `El CSS que sirve Vite todavía no tiene ${arg}.`,
    }
  },
  /** La consulta de Browserslist del proyecto (package.json o .browserslistrc) */
  browserslist: ({ vfs }, arg) => {
    const query = browserslistQuery(vfs)
    return {
      // El orden de las partes no importa: "safari >= 15, defaults" vale igual
      ok: sameParts(query, normalizeQuery(arg)),
      message: query
        ? `La consulta de Browserslist es «${query}», no «${arg}».`
        : 'No encuentro la consulta de Browserslist: añade "browserslist" a package.json.',
    }
  },
  /** vite.config tiene el alias indicado. Formato: "@=src" */
  alias: ({ vfs }, arg) => {
    const [find, target] = arg.split('=')
    const alias = configAliases(vfs).find((a) => a.find === find)
    return {
      ok: alias !== undefined && alias.replacement === target,
      message: alias
        ? `El alias '${find}' apunta a ${alias.replacement || 'la raíz'}/, no a ${target}/.`
        : `vite.config.js no tiene todavía el alias '${find}' dentro de resolve.alias.`,
    }
  },
  /** La base que calcula vite.config para cada comando. Formato: "serve=/;build=/mi-web/" */
  'config-base': ({ vfs }, arg) => {
    const wanted = arg.split(';').map((p) => p.split('=') as [ViteCommand, string])
    const wrong = wanted.find(
      ([command, base]) =>
        configBaseFor(vfs, {
          command,
          mode: command === 'build' ? 'production' : 'development',
        }) !== base,
    )
    return {
      ok: wrong === undefined,
      message: wrong
        ? `Con command '${wrong[0]}', la base tiene que ser '${wrong[1]}' y ahora es '${configBaseFor(vfs, { command: wrong[0], mode: wrong[0] === 'build' ? 'production' : 'development' })}'.`
        : '',
    }
  },
  /** Las pruebas de Vitest (simuladas) pasan todas. Argumento: cuántas como mínimo */
  vitest: ({ vfs }, arg) => {
    const run = runVitest(vfs)
    const min = Number(arg) || 1
    const message = run.empty
      ? 'Todavía no hay ningún archivo de prueba (.test.js).'
      : run.unsupported.length > 0
        ? run.unsupported[0]!
        : run.failed > 0
          ? `Falla${run.failed === 1 ? '' : 'n'} ${run.failed} prueba${run.failed === 1 ? '' : 's'}: ejecuta npm test para ver por qué.`
          : `Hay ${run.passed} prueba${run.passed === 1 ? '' : 's'}; hacen falta al menos ${min}.`
    return {
      ok: !run.empty && run.unsupported.length === 0 && run.failed === 0 && run.passed >= min,
      message,
    }
  },
  /** server.proxy envía el prefijo al destino. Formato: "/api=http://localhost:3001" */
  proxy: ({ vfs }, arg) => {
    const i = arg.indexOf('=')
    const rule = serverProxy(vfs).find((r) => r.prefix === arg.slice(0, i))
    return {
      ok: rule !== undefined && rule.target.replace(/\/$/, '') === arg.slice(i + 1),
      message: rule
        ? `${rule.prefix} va a ${rule.target}, no a ${arg.slice(i + 1)}.`
        : `vite.config.js no tiene todavía ${arg.slice(0, i)} dentro de server.proxy.`,
    }
  },
  /** Un plugin de vite.config.js (en la lista plugins) escribe con console.log en el hook */
  'plugin-log': ({ vfs }, arg) => {
    const plugins = inlinePlugins(vfs)
    const withHook = plugins.filter((p) => p.hooks.includes(arg as never))
    return {
      ok: withHook.some((p) => (p.logs[arg as keyof typeof p.logs]?.length ?? 0) > 0),
      message:
        plugins.length === 0
          ? 'No hay ningún plugin propio en la lista plugins de vite.config.js (un objeto con name).'
          : withHook.length === 0
            ? `Tu plugin no tiene todavía el hook ${arg}.`
            : `El hook ${arg} tiene que escribir un texto con console.log('…').`,
    }
  },
  /** rollup-plugin-visualizer está importado y en la lista plugins */
  visualizer: ({ vfs }) => ({
    ok: visualizerOptions(vfs) !== null,
    message:
      "Importa visualizer de 'rollup-plugin-visualizer' y añade visualizer() a la lista plugins.",
  }),
  /** ESLint. "config": eslint.config.js del curso; "clean": npm run lint no encuentra nada */
  eslint: ({ vfs }, arg) => {
    const config = eslintConfig(vfs)
    if (!config) return { ok: false, message: 'Falta eslint.config.js en la raíz del proyecto.' }
    if (arg === 'config') {
      const missing = [
        !config.recommended && "extends: ['js/recommended']",
        !config.browserGlobals && 'languageOptions: { globals: globals.browser }',
        !config.ignores.includes('dist') && "globalIgnores(['dist'])",
      ].filter(Boolean)
      return {
        ok: missing.length === 0,
        message: `A eslint.config.js le falta: ${missing.join(', ')}.`,
      }
    }
    const run = runEslint(vfs)
    if (run.kind !== 'done') {
      return {
        ok: false,
        message: 'ESLint no puede ejecutarse: prueba npx eslint . y lee el error.',
      }
    }
    const first = run.problems[0]
    return {
      ok: !first,
      message: first
        ? `ESLint encuentra ${run.problems.length} problema${run.problems.length === 1 ? '' : 's'}: ${first.path} ${first.line}:${first.column} ${first.message}.`
        : '',
    }
  },
  /** Prettier. "course": .prettierrc con el estilo del curso; "clean": --check pasa */
  prettier: ({ vfs }, arg) => {
    const { options, source, error } = prettierOptions(vfs)
    if (error) return { ok: false, message: `.prettierrc no es JSON válido: ${error}` }
    if (arg === 'course') {
      return {
        ok: !!source && !options.semi && options.singleQuote && options.printWidth === 100,
        message: source
          ? 'El estilo del curso es "semi": false, "singleQuote": true y "printWidth": 100.'
          : 'Falta .prettierrc en la raíz del proyecto.',
      }
    }
    const bad = runPrettier(vfs).files.filter((f) => f.changed)
    return {
      ok: bad.length === 0,
      message: `Prettier cambiaría ${bad.map((f) => f.path).join(', ')}: ejecuta npm run format.`,
    }
  },
  /** Husky activo: Git busca los hooks en .husky/_ */
  husky: ({ vfs }) => {
    const state = readGitState(vfs)
    return {
      ok: state?.hooksPath === HUSKY_HOOKS_PATH && isFile(vfs, `${HUSKY_HOOKS_PATH}/pre-commit`),
      message: 'Los hooks no están activos: ejecuta npx husky init.',
    }
  },
  /** lint-staged ejecuta la tarea con ese tipo de archivo. Formato: "*.css=prettier --check" */
  'lint-staged': ({ vfs }, arg) => {
    const [glob, task] = arg.split('=') as [string, string]
    const sample = `src/archivo${glob.replace(/^\*/, '')}`
    const config = lintStagedConfig(vfs)
    const ok = Object.entries(config ?? {}).some(
      ([pattern, tasks]) => stagedMatch(pattern, sample) && tasks.some((t) => t.trim() === task),
    )
    return {
      ok,
      message: config
        ? `Ningún patrón de "lint-staged" ejecuta ${task} con los archivos ${glob}.`
        : 'package.json no tiene todavía la clave "lint-staged".',
    }
  },
  /** Todo está guardado en un commit (git status limpio) */
  'git-clean': ({ vfs }) => {
    const state = readGitState(vfs)
    if (!state) return { ok: false, message: 'El proyecto no tiene repositorio Git.' }
    const st = gitStatus(vfs, state)
    const pending = st.staged.length + st.unstaged.length + st.untracked.length
    return {
      ok: pending === 0,
      message: st.staged.length
        ? 'Hay cambios preparados sin commit: el commit no se ha hecho (¿lo ha parado el hook?).'
        : 'Quedan cambios sin guardar: git add . y git commit -m "…".',
    }
  },
  /** El workflow pasa ESLint y Prettier antes del build. "pushed": también en lo subido a GitHub */
  'ci-checks': ({ vfs }, arg) => {
    const local = checksBeforeBuild(vfs)
    if (!local.lint || !local.format) {
      return {
        ok: false,
        message: `Falta en el workflow, antes de Build: ${[!local.lint && 'npm run lint', !local.format && 'npx prettier --check .'].filter(Boolean).join(' y ')}.`,
      }
    }
    if (arg !== 'pushed') return { ok: true }
    const tree = publishState(vfs)?.published?.tree
    const remote = tree ? checksBeforeBuild(tree) : null
    const run = tree ? simulateCi(tree) : null
    return {
      ok: !!remote?.lint && !!remote.format && !!run?.ok,
      message:
        !remote?.lint || !remote.format
          ? 'El cambio todavía no está en GitHub: git add, git commit y git push.'
          : 'El workflow simulado falla: mira la visual para ver en qué paso.',
    }
  },
  /** compression() de vite-plugin-compression2 está en la lista plugins de vite.config */
  compression: ({ vfs }) => ({
    ok: compressionOptions(vfs) !== null,
    message:
      "Falta compression() en vite.config.js: import { compression } from 'vite-plugin-compression2' y compression() en plugins.",
  }),
  /** dist/ tiene index.html comprimido con el algoritmo (gzip o brotli) */
  compressed: ({ vfs }, arg) => {
    const ext = arg === 'gzip' ? EXTENSION.gzip : EXTENSION.brotliCompress
    return {
      ok: vfs[`dist/index.html${ext}`]?.kind === 'binary',
      message: `En dist/ no está index.html${ext}: haz npm run build con el plugin configurado.`,
    }
  },
  /** Comprobaciones de Lighthouse del curso: seo (meta description), accessibility (contraste) */
  lighthouse: ({ vfs }, arg) => {
    const c = perfChecks(vfs)
    if (arg === 'seo')
      return {
        ok: c.missingDescription.length === 0,
        message: `Falta <meta name="description" content="…" /> en ${c.missingDescription.join(' y ')}.`,
      }
    return {
      ok: c.contrastOk,
      message: `El texto del menú tiene un contraste de ${c.contrast?.ratio.toFixed(2)}:1 sobre su fondo; Lighthouse pide al menos ${CONTRAST_MIN}:1.`,
    }
  },
  /** Core Web Vitals del curso: cls (todas las <img> con width y height), lcp (fetchpriority en la portada) */
  cwv: ({ vfs }, arg) => {
    const c = perfChecks(vfs)
    if (arg === 'cls')
      return {
        ok: c.unsized.length === 0,
        message: `Hay imágenes sin width y height: ${c.unsized.map((t) => `${t.file} (línea ${t.line})`).join(', ')}.`,
      }
    return {
      ok: c.lcpPriority,
      message: 'La imagen de portada todavía no lleva fetchpriority="high".',
    }
  },
  /** El texto aparece una sola vez en el archivo (por ejemplo, un color sustituido por una variable) */
  once: ({ content }, arg) => ({
    ok: (content ?? '').split(arg).length - 1 === 1,
    message: `${arg} tiene que aparecer una sola vez.`,
  }),
}

function sameParts(a: string, b: string): boolean {
  const parts = (q: string) =>
    q
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .sort()
      .join('|')
  return parts(a) === parts(b)
}

export function parseValidatorId(id: ValidatorId): { name: string; arg: string } {
  const i = id.indexOf(':')
  return i === -1 ? { name: id, arg: '' } : { name: id.slice(0, i), arg: id.slice(i + 1) }
}

/** Varios validadores se encadenan con " && " */
export function runValidator(id: ValidatorId, input: ValidatorInput): ValidatorResult {
  for (const part of id.split(' && ')) {
    const { name, arg } = parseValidatorId(part.trim())
    const validator = VALIDATORS[name]
    if (!validator) return { ok: false, message: `Validador desconocido: ${name}` }
    const r = validator(input, arg)
    if (!r.ok) return r
  }
  return { ok: true }
}
