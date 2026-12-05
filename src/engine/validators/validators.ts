/**
 * Validadores de retos edit-file. Una lección los nombra con un id ("contains:color: red")
 * y el motor ejecuta la función registrada: nunca se evalúa código escrito en la lección.
 * Formato del id: "nombre" o "nombre:argumento".
 */
import type { ProjectSnapshot, ValidatorId } from '../types'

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
