/**
 * Lista de comprobación profesional del proyecto final (lección 58). Cada punto se calcula con
 * el proyecto del alumno, así que se pone en verde en cuanto el cambio está hecho.
 */
import { buildInputs, htmlPages, pageNav, renderHtml } from '../html/pages'
import { simulateBuild } from '../simulator/build'
import { isIgnored, publishState } from '../terminal/git'
import { configBase } from '../terminal/terminal'
import type { ProjectSnapshot } from '../types'
import { isFile, readText } from '../vfs/vfs'

export type ChecklistId =
  | 'base'
  | 'gitignore'
  | 'workflow'
  | 'inputs'
  | 'build'
  | 'head'
  | 'images'
  | 'nav'
  | 'not-found'
  | 'published'

export interface ChecklistItem {
  id: ChecklistId
  label: string
  ok: boolean
  /** Qué falta, o por qué está bien */
  detail: string
}

const WORKFLOW_DIR = '.github/workflows/'

function projectName(vfs: ProjectSnapshot): string {
  try {
    const name = (JSON.parse(readText(vfs, 'package.json') ?? '{}') as { name?: unknown }).name
    return typeof name === 'string' && name ? name : 'mi-web'
  } catch {
    return 'mi-web'
  }
}

const list = (items: string[]) => items.join(', ')

/** Comprueba el proyecto como lo haría alguien antes de darlo por terminado */
export function proChecklist(vfs: ProjectSnapshot): ChecklistItem[] {
  const items: ChecklistItem[] = []
  const add = (id: ChecklistId, label: string, ok: boolean, good: string, bad: string) =>
    items.push({ id, label, ok, detail: ok ? good : bad })

  const repo = projectName(vfs)
  const base = configBase(vfs)
  add(
    'base',
    'base coincide con el repositorio',
    base === `/${repo}/`,
    `base: '${base}' para https://…github.io/${repo}/`,
    `base es '${base}' y el repositorio se llama ${repo}: en GitHub Pages fallarían los recursos.`,
  )

  const ignored = isIgnored(vfs, 'node_modules/x') && isIgnored(vfs, 'dist/index.html')
  add(
    'gitignore',
    '.gitignore deja fuera node_modules y dist',
    ignored,
    'Ni las dependencias ni el build van al repositorio.',
    'Añade node_modules y dist a .gitignore.',
  )

  const workflows = Object.keys(vfs).filter((p) => p.startsWith(WORKFLOW_DIR) && /\.ya?ml$/.test(p))
  const deploys = workflows.some((p) => {
    const text = readText(vfs, p) ?? ''
    return /npm run build/.test(text) && /path:\s*['"]?\.\/dist['"]?/.test(text)
  })
  add(
    'workflow',
    'Despliegue automático con GitHub Actions',
    deploys,
    `${workflows.join(', ')} construye y publica dist/.`,
    'Falta un workflow en .github/workflows/ que ejecute npm run build y publique ./dist.',
  )

  const pages = htmlPages(vfs)
  const inputs = buildInputs(vfs)
  const missing = inputs ? pages.filter((p) => !inputs.some((i) => i.path === p)) : pages
  add(
    'inputs',
    'Todas las páginas están en input',
    missing.length === 0,
    `vite build construye ${list(pages)}.`,
    inputs
      ? `vite build no construye ${list(missing)}: añádela a input en vite.config.js.`
      : 'No se entiende input en vite.config.js.',
  )

  const build = simulateBuild(vfs, { base })
  add(
    'build',
    'npm run build termina sin errores',
    build.ok,
    `${Object.keys(build.dist).length} archivos en dist/.`,
    build.errors[0] ?? 'El build falla: mira la terminal.',
  )

  const rendered = pages.map((p) => ({ page: p, html: renderHtml(vfs, p).html }))
  const titles = rendered.map(
    ({ html }) => /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? '',
  )
  const headProblems: string[] = []
  rendered.forEach(({ page, html }, i) => {
    if (!/<html\b[^>]*\blang="[^"]+"/i.test(html)) headProblems.push(`${page}: falta lang`)
    if (!titles[i]) headProblems.push(`${page}: falta <title>`)
    else if (titles.indexOf(titles[i]!) !== i) headProblems.push(`${page}: <title> repetido`)
    if (!/<meta\s+name="description"\s+content="[^"]{10,}"/i.test(html))
      headProblems.push(`${page}: falta <meta name="description">`)
  })
  add(
    'head',
    'Cada página tiene idioma, título propio y descripción',
    headProblems.length === 0,
    'Los buscadores muestran el título y la descripción de cada página.',
    `${list(headProblems)}.`,
  )

  const imageProblems: string[] = []
  for (const { page, html } of rendered) {
    for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
      const src = /\bsrc="([^"]*)"/.exec(tag)?.[1] ?? '?'
      if (!/\balt="/.test(tag)) imageProblems.push(`${page}: ${src} sin alt`)
      if (!/\bwidth="/.test(tag) || !/\bheight="/.test(tag))
        imageProblems.push(`${page}: ${src} sin width y height`)
    }
  }
  add(
    'images',
    'Imágenes con alt, width y height',
    imageProblems.length === 0,
    'Texto alternativo para quien no ve la imagen y sin saltos al cargar.',
    `${list(imageProblems)}.`,
  )

  const navProblems = pages.filter((p) => {
    const links = pageNav(vfs, p)
    return links.length > 0 && links.filter((l) => l.current === 'page').length !== 1
  })
  add(
    'nav',
    'El menú marca la página actual (aria-current)',
    navProblems.length === 0,
    'Cada página marca su enlace con aria-current="page".',
    `Revisa el menú de ${list(navProblems)}.`,
  )

  add(
    'not-found',
    'Página 404 propia',
    isFile(vfs, 'public/404.html'),
    'GitHub Pages enseña public/404.html (copiado a dist/) si una dirección no existe.',
    'Crea public/404.html: Vite la copia tal cual a dist/ y GitHub Pages la usa para las direcciones que no existen.',
  )

  const pub = publishState(vfs)
  const published = !!pub && pub.pending.length === 0 && pub.unpushed.length === 0
  add(
    'published',
    'Todo guardado en un commit y subido a GitHub',
    published,
    'La web publicada es la de tu último commit.',
    !pub
      ? 'El proyecto no es un repositorio git.'
      : pub.pending.length > 0
        ? `${pub.pending.length} archivos con cambios sin commit: git add . y git commit.`
        : `${pub.unpushed.length} commit sin subir: git push.`,
  )
  return items
}
