/**
 * Paquetes que se pueden instalar en la terminal simulada (además de los de Vite).
 * Datos REALES capturados el 5 dic 2026 (npm 11.6.2) instalándolos en el proyecto
 * vanilla recién creado, en este orden: autoprefixer y después sass-embedded.
 * Los de imágenes (fase 8) se capturaron el 6 dic 2026, uno a uno y juntos, sobre el
 * proyecto con autoprefixer: vite-plugin-image-optimizer, sharp y svgo (27 paquetes juntos)
 * y vite-imagetools, que comparte sharp.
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
  /** Dependencias que también están en esta lista (se instalan con él si faltan) */
  requires?: string[]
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
  'vite-plugin-image-optimizer': {
    version: '^2.0.3',
    added: 3,
    funding: 0,
    seconds: 3,
    dirs: ['ansi-colors', 'pathe', 'vite-plugin-image-optimizer'],
  },
  sharp: {
    version: '^0.35.6',
    added: 7,
    funding: 2,
    seconds: 3,
    dirs: ['@emnapi', '@img', 'semver', 'sharp', 'tslib'],
  },
  svgo: {
    version: '^4.1.0',
    added: 17,
    funding: 9,
    seconds: 3,
    dirs: [
      'boolbase',
      'commander',
      'css-select',
      'css-tree',
      'css-what',
      'csso',
      'dom-serializer',
      'domelementtype',
      'domhandler',
      'domutils',
      'entities',
      'mdn-data',
      'nth-check',
      'sax',
      'svgo',
    ],
  },
  'vite-imagetools': {
    version: '^12.0.2',
    added: 5,
    funding: 0,
    seconds: 3,
    dirs: ['@rollup', '@types', 'estree-walker', 'imagetools-core', 'vite-imagetools'],
    requires: ['sharp'],
  },
  /** Fase 12: no tiene dependencias (capturado el 6 dic 2026 sobre el proyecto de la fase 8) */
  'vite-plugin-html-inject': {
    version: '^1.2.0',
    added: 1,
    funding: 0,
    seconds: 2,
    dirs: ['vite-plugin-html-inject'],
  },
  /**
   * Fase 9: capturado el 6 dic 2026 sobre el proyecto de la lección 27 (19 paquetes, 4 de
   * ellos con financiación según package-lock.json)
   */
  vitest: {
    version: '^5.1.2',
    added: 19,
    funding: 4,
    seconds: 4,
    dirs: [
      '@jridgewell',
      '@types',
      '@vitest',
      'assertion-error',
      'chai',
      'es-module-lexer',
      'expect-type',
      'magic-string',
      'obug',
      'std-env',
      'tinybench',
      'tinyexec',
      'vitest',
      'why-is-node-running',
    ],
  },
  /** Real (7 dic 2026), con el proyecto de la lección 32: «added 27 packages … in 3s» */
  'rollup-plugin-visualizer': {
    version: '^7.3.0',
    added: 27,
    funding: 19,
    seconds: 3,
    dirs: [
      'ansi-regex',
      'ansi-styles',
      'bundle-name',
      'cliui',
      'default-browser',
      'default-browser-id',
      'define-lazy-prop',
      'escalade',
      'get-caller-file',
      'get-east-asian-width',
      'is-docker',
      'is-in-ssh',
      'is-inside-container',
      'is-wsl',
      'open',
      'powershell-utils',
      'rollup-plugin-visualizer',
      'run-applescript',
      'string-width',
      'strip-ansi',
      'wrap-ansi',
      'wsl-utils',
      'y18n',
      'yargs',
      'yargs-parser',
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

/** Los paquetes y las dependencias de la lista que traen consigo */
function withRequired(names: string[]): string[] {
  const all = new Set<string>()
  for (const n of names) {
    all.add(n)
    for (const r of EXTRA_PACKAGES[n]?.requires ?? []) all.add(r)
  }
  return [...all]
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
  const wanted = withRequired(declaredExtras(next))
  let newOnes = 0
  for (const n of wanted) {
    const extra = EXTRA_PACKAGES[n]!
    if (!fresh && installed(vfs, n)) continue
    for (const d of extra.dirs) next = mkdir(next, `node_modules/${d}`)
    added += extra.added
    seconds = Math.max(seconds, extra.seconds)
    newOnes++
  }
  // Varios paquetes nuevos en una orden tardan algo más (3 s cada uno, 5 s los tres juntos)
  if (!fresh && newOnes > 1) seconds += newOnes - 1
  // Sin nada nuevo, npm tarda lo mismo en comprobarlo
  if (!fresh && newOnes === 0) {
    seconds = Math.max(1, ...names.map((n) => EXTRA_PACKAGES[n]?.seconds ?? 1))
  }

  const extras = withRequired(declaredExtras(next)).map((n) => EXTRA_PACKAGES[n]!)
  const audited = BASE.audited + extras.reduce((s, e) => s + e.added, 0)
  const funding = BASE.funding + extras.reduce((s, e) => s + e.funding, 0)
  return { vfs: next, lines: summary(added, audited, funding, seconds) }
}
