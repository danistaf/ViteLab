/**
 * Validadores de retos edit-file. Una lección los nombra con un id ("contains:color: red")
 * y el motor ejecuta la función registrada: nunca se evalúa código escrito en la lección.
 * Formato del id: "nombre" o "nombre:argumento".
 */
import { buildModuleGraph } from '../simulator/graph'
import type { ProjectSnapshot, ValidatorId } from '../types'
import { isDir, isFile, normalizePath, readText } from '../vfs/vfs'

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
