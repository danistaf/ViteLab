/**
 * Variables de entorno como las carga Vite (documentación «Env Variables and Modes»):
 * .env, .env.local, .env.[modo] y .env.[modo].local, de menos a más prioridad. Solo las que
 * empiezan por VITE_ llegan a import.meta.env; los valores siempre son texto.
 */
import type { ProjectSnapshot } from '../types'
import { readText } from '../vfs/vfs'

export const ENV_PREFIX = 'VITE_'

/** Archivos que lee Vite en un modo, en orden de prioridad creciente */
export function envFiles(mode: string): string[] {
  return ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]
}

/** Lee un archivo .env: CLAVE=valor, comentarios con #, comillas opcionales */
export function parseDotenv(text: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = /^(?:export\s+)?([\w.-]+)\s*=\s*(.*)$/.exec(line)
    if (!m) continue
    let value = m[2]!.trim()
    const quoted = /^(["'`])([\s\S]*)\1$/.exec(value)
    if (quoted) value = quoted[2]!
    else value = value.replace(/\s+#.*$/, '').trim()
    out[m[1]!] = value
  }
  return out
}

export interface LoadedEnv {
  /** Todas las variables, con la prioridad aplicada */
  all: Record<string, string>
  /** Las que llegan al navegador (prefijo VITE_) */
  exposed: Record<string, string>
  /** Archivos que existen y se han leído, en orden */
  files: string[]
  /** De qué archivo sale el valor final de cada variable */
  source: Record<string, string>
}

export function loadEnv(vfs: ProjectSnapshot, mode: string): LoadedEnv {
  const all: Record<string, string> = {}
  const source: Record<string, string> = {}
  const files: string[] = []
  for (const file of envFiles(mode)) {
    const text = readText(vfs, file)
    if (text === undefined) continue
    files.push(file)
    for (const [k, v] of Object.entries(parseDotenv(text))) {
      all[k] = v
      source[k] = file
    }
  }
  const exposed = Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(ENV_PREFIX)))
  return { all, exposed, files, source }
}
