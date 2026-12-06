/**
 * Paquetes que se pueden instalar en la terminal simulada (además de los de Vite).
 * Datos REALES capturados el 5 dic 2026 (npm 11.6.2) instalándolos en el proyecto
 * vanilla recién creado, en este orden: autoprefixer y después sass-embedded.
 */
import { NODE_MODULES_PACKAGES } from '../../content/realOutputs'
import type { ProjectSnapshot } from '../types'
import { isDir, mkdir, readText, remove, writeText } from '../vfs/vfs'

export interface ExtraPackage {
  version: string
  /** Paquetes nuevos que añade npm */
  added: number
  /** Paquetes nuevos que piden financiación (línea «looking for funding») */
  funding: number
  seconds: number
  /** Carpetas nuevas en node_modules/ */
  dirs: string[]
}

export const EXTRA_PACKAGES: Record<string, ExtraPackage> = {
  autoprefixer: {
    version: '^10.7.1',
    added: 10,
    funding: 5,
    seconds: 4,
    dirs: [
      'autoprefixer',
      'baseline-browser-mapping',
      'browserslist',
      'caniuse-lite',
      'electron-to-chromium',
      'escalade',
      'fraction.js',
      'node-releases',
      'postcss-value-parser',
      'update-browserslist-db',
    ],
  },
  'sass-embedded': {
    version: '^1.108.2',
    added: 19,
    funding: 2,
    seconds: 8,
    dirs: [
      '@bufbuild',
      '@parcel',
      'chokidar',
      'colorjs.io',
      'has-flag',
      'immutable',
      'is-extglob',
      'is-glob',
      'node-addon-api',
      'readdirp',
      'rxjs',
      'sass-embedded',
      'sass-embedded-win32-x64',
      'supports-color',
      'sync-child-process',
      'sync-message-port',
      'tslib',
      'varint',
    ],
  },
  /** Ya viene con Vite: instalarlo solo lo anota en package.json */
  postcss: { version: '^8.5.34', added: 0, funding: 0, seconds: 1, dirs: [] },
}

/** Lo que instala `npm install` en el proyecto recién creado */
const BASE = { added: 16, audited: 17, funding: 8, seconds: 6 }

interface PackageJson {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  [key: string]: unknown
}

function readPkg(vfs: ProjectSnapshot): PackageJson {
  try {
    return JSON.parse(readText(vfs, 'package.json') ?? '{}') as PackageJson
  } catch {
    return {}
  }
}

const sortKeys = (o: Record<string, string>) =>
  Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))

/** Paquetes extra que pide package.json */
export function declaredExtras(vfs: ProjectSnapshot): string[] {
  const pkg = readPkg(vfs)
  return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter(
    (n) => n in EXTRA_PACKAGES,
  )
}

const installed = (vfs: ProjectSnapshot, name: string) =>
  EXTRA_PACKAGES[name]!.dirs.length === 0 || isDir(vfs, `node_modules/${name}`)

export interface InstallOutcome {
  vfs: ProjectSnapshot
  lines: string[]
}

function summary(added: number, audited: number, funding: number, seconds: number): string[] {
  const head =
    added > 0
      ? `added ${added} package${added === 1 ? '' : 's'}, and audited ${audited} packages in ${seconds}s`
      : `up to date, audited ${audited} packages in ${seconds}s`
  return [
    head,
    '',
    `${funding} packages are looking for funding`,
    '  run `npm fund` for details',
    '',
    'found 0 vulnerabilities',
  ]
}

/**
 * `npm install` (sin nombres) o `npm install [-D] paquete…`.
 * Devuelve null en `lines` si algún paquete no está en la simulación.
 */
export function npmInstallPackages(
  vfs: ProjectSnapshot,
  names: string[],
  dev: boolean,
): InstallOutcome {
  let next = vfs
  let added = 0
  let seconds = 1
  // `npm install` sin nombres se simula siempre como una instalación limpia (salida de la lección 3)
  const fresh = names.length === 0 || !isDir(vfs, 'node_modules')

  if (names.length > 0) {
    const pkg = readPkg(next)
    const field = dev ? 'devDependencies' : 'dependencies'
    const deps = { ...(pkg[field] ?? {}) }
    for (const n of names) deps[n] = EXTRA_PACKAGES[n]!.version
    pkg[field] = sortKeys(deps)
    next = writeText(next, 'package.json', `${JSON.stringify(pkg, null, 2)}\n`)
  }

  if (fresh) {
    next = mkdir(next, 'node_modules')
    next = remove(next, 'node_modules')
    for (const p of NODE_MODULES_PACKAGES) next = mkdir(next, `node_modules/${p}`)
    added += BASE.added
    seconds = BASE.seconds
  }
  for (const n of declaredExtras(next)) {
    const extra = EXTRA_PACKAGES[n]!
    if (!fresh && installed(vfs, n)) continue
    for (const d of extra.dirs) next = mkdir(next, `node_modules/${d}`)
    added += extra.added
    seconds = Math.max(seconds, extra.seconds)
  }

  const extras = declaredExtras(next).map((n) => EXTRA_PACKAGES[n]!)
  const audited = BASE.audited + extras.reduce((s, e) => s + e.added, 0)
  const funding = BASE.funding + extras.reduce((s, e) => s + e.funding, 0)
  return { vfs: next, lines: summary(added, audited, funding, seconds) }
}
