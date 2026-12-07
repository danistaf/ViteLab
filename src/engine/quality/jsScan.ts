/**
 * Lectura ligera de JavaScript para las comprobaciones de la fase 13. No es un analizador
 * completo: tapa comentarios y textos para que las búsquedas solo vean código.
 */

/**
 * Devuelve el mismo código con los comentarios y el contenido de las cadenas cambiados por
 * espacios (los saltos de línea se conservan, así las posiciones no cambian). Dentro de las
 * plantillas `…${expresión}…` la expresión se conserva: es código.
 */
export function maskJs(src: string, strings = true): string {
  const out = src.split('')
  let i = 0
  // Pila de plantillas abiertas: cuántas llaves hay abiertas dentro de cada ${…}
  const templates: number[] = []
  const blank = (from: number, to: number) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' '
  }
  const readTemplate = () => {
    // i está justo después de ` o de }
    while (i < src.length) {
      const c = src[i]
      if (c === '\\') {
        blank(i, i + 2)
        i += 2
      } else if (c === '`') {
        i++
        return
      } else if (c === '$' && src[i + 1] === '{') {
        i += 2
        templates.push(0)
        return
      } else {
        blank(i, i + 1)
        i++
      }
    }
  }
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1]
    if (c === '/' && next === '/') {
      const end = src.indexOf('\n', i)
      const stop = end === -1 ? src.length : end
      blank(i, stop)
      i = stop
    } else if (c === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2)
      const stop = end === -1 ? src.length : end + 2
      blank(i, stop)
      i = stop
    } else if (c === '"' || c === "'") {
      let j = i + 1
      while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1
      if (strings) blank(i + 1, j)
      i = j + 1
    } else if (c === '`') {
      i++
      readTemplate()
    } else if (templates.length > 0 && c === '{') {
      templates[templates.length - 1]!++
      i++
    } else if (templates.length > 0 && c === '}') {
      if (templates[templates.length - 1] === 0) {
        templates.pop()
        i++
        readTemplate()
      } else {
        templates[templates.length - 1]!--
        i++
      }
    } else {
      i++
    }
  }
  return out.join('')
}

/** Línea y columna (desde 1) de una posición del texto */
export function lineCol(src: string, index: number): { line: number; column: number } {
  const before = src.slice(0, index)
  const line = before.split('\n').length
  return { line, column: index - before.lastIndexOf('\n') }
}

export interface Declaration {
  name: string
  index: number
  kind: 'import' | 'function' | 'class' | 'variable'
  /** La variable recibe un valor al declararla (const x = …) */
  assigned: boolean
  exported: boolean
}

const ID = '[A-Za-z_$][\\w$]*'

/** Nombres que declara el archivo: imports, funciones, clases y variables */
export function declarations(code: string): Declaration[] {
  const found: Declaration[] = []
  const add = (d: Declaration) => {
    if (!found.some((f) => f.index === d.index)) found.push(d)
  }

  // import x, { a, b as c }, * as ns from '…'
  const importRe = /(^|[;\n])\s*import\s+([^;'"`]*?)\s*from\s*['"`]/g
  for (let m = importRe.exec(code); m; m = importRe.exec(code)) {
    const clause = m[2]!
    if (!clause.trim() || clause.trim().startsWith('(')) continue
    const clauseAt = m.index + m[0].indexOf(clause, m[1]!.length)
    const localRe = new RegExp(`(?:\\bas\\s+)?(${ID})(?=\\s*(?:,|\\}|$))`, 'g')
    const braces = clause.indexOf('{')
    // Lo que va antes de { (import por defecto o * as ns) y lo de dentro de las llaves
    for (let l = localRe.exec(clause); l; l = localRe.exec(clause)) {
      const name = l[1]!
      const inside = braces >= 0 && l.index > braces
      // En { a as b } el nombre local es b: se salta la a
      const after = clause.slice(l.index + l[0].length)
      if (inside && /^\s+as\b/.test(after)) continue
      if (name === 'as') continue
      add({
        name,
        index: clauseAt + l.index + l[0].lastIndexOf(name),
        kind: 'import',
        assigned: false,
        exported: false,
      })
    }
  }

  const fnRe = new RegExp(
    `(^|[^.\\w$])(export\\s+(?:default\\s+)?)?(?:async\\s+)?function\\s*\\*?\\s*(${ID})\\s*\\(`,
    'g',
  )
  for (let m = fnRe.exec(code); m; m = fnRe.exec(code)) {
    const name = m[3]!
    add({
      name,
      index: m.index + m[0].lastIndexOf(name),
      kind: 'function',
      assigned: false,
      exported: !!m[2],
    })
  }

  const classRe = new RegExp(`(^|[^.\\w$])(export\\s+(?:default\\s+)?)?class\\s+(${ID})`, 'g')
  for (let m = classRe.exec(code); m; m = classRe.exec(code)) {
    const name = m[3]!
    add({
      name,
      index: m.index + m[0].lastIndexOf(name),
      kind: 'class',
      assigned: false,
      exported: !!m[2],
    })
  }

  // const x = …, let y, var { a, b } = …
  const varRe = /(^|[^.\w$])(export\s+)?(const|let|var)\s+/g
  for (let m = varRe.exec(code); m; m = varRe.exec(code)) {
    const exported = !!m[2]
    let at = m.index + m[0].length
    // Recorre la lista de declaradores separados por comas (hasta ; o salto de línea sin coma)
    for (;;) {
      const rest = code.slice(at)
      const pattern = /^(\{[^}]*\}|\[[^\]]*\]|[A-Za-z_$][\w$]*)\s*(=)?/.exec(rest)
      if (!pattern) break
      const target = pattern[1]!
      const assigned = !!pattern[2]
      // for (const x of …) también asigna un valor en cada vuelta
      const loop = /^\s*(of|in)\b/.test(rest.slice(pattern[0].length))
      const names =
        target.startsWith('{') || target.startsWith('[')
          ? [...target.matchAll(new RegExp(`(?:\\.\\.\\.)?(${ID})(?=\\s*(?:,|\\}|\\]|=|$))`, 'g'))]
              .filter((n) => !/:\s*$/.test(target.slice(0, n.index)))
              .map((n) => ({ name: n[1]!, offset: n.index + n[0].length - n[1]!.length }))
          : [{ name: target, offset: 0 }]
      for (const n of names) {
        add({
          name: n.name,
          index: at + n.offset,
          kind: 'variable',
          assigned: assigned || loop,
          exported,
        })
      }
      // Salta el valor hasta la coma de nivel 0 (siguiente declarador) o el final
      let depth = 0
      let k = at + pattern[0].length
      let more = false
      for (; k < code.length; k++) {
        const c = code[k]
        if (c === '(' || c === '[' || c === '{') depth++
        else if (c === ')' || c === ']' || c === '}') {
          if (depth === 0) break
          depth--
        } else if (depth === 0 && c === ';') break
        else if (depth === 0 && c === ',') {
          more = true
          break
        } else if (depth === 0 && c === '\n' && !/^\s*[-+*/.?:|&=,]/.test(code.slice(k + 1))) {
          // Fin de la sentencia (sin punto y coma)
          const tail = code.slice(at + pattern[0].length, k).trim()
          if (tail && !/[-+*/=(,.?:|&]$/.test(tail)) break
        }
      }
      if (!more) break
      at = k + 1
      while (/\s/.test(code[at] ?? '')) at++
    }
  }

  return found.sort((a, b) => a.index - b.index)
}

/** ¿Se usa el nombre en algún sitio que no sea su declaración? */
export function isUsed(code: string, d: Declaration): boolean {
  const re = new RegExp(`(?<![\\w$.])${d.name.replace(/\$/g, '\\$')}(?![\\w$])`, 'g')
  for (let m = re.exec(code); m; m = re.exec(code)) {
    if (m.index === d.index) continue
    const before = code.slice(0, m.index).trimEnd()
    const after = code.slice(m.index + m[0].length)
    // Clave de un objeto ({ nombre: valor }): no es un uso
    if (/^\s*:(?!:)/.test(after) && /[{,]$/.test(before)) continue
    // Otra declaración con el mismo nombre (otra función con el mismo parámetro…) sí cuenta
    return true
  }
  return false
}

/** Posiciones en las que aparece un nombre suelto (no como propiedad: obj.nombre) */
export function references(code: string, name: string): number[] {
  const re = new RegExp(`(?<![\\w$.])${name}(?![\\w$])`, 'g')
  const at: number[] = []
  for (let m = re.exec(code); m; m = re.exec(code)) {
    const before = code.slice(0, m.index).trimEnd()
    const after = code.slice(m.index + m[0].length)
    if (/^\s*:(?!:)/.test(after) && /[{,]$/.test(before)) continue
    at.push(m.index)
  }
  return at
}
