/**
 * Procesado de CSS simulado: lo justo para enseñar qué hacen Autoprefixer y la
 * minificación de Vite 8 (Lightning CSS). No es un procesador completo.
 */
import {
  BROWSERSLIST_QUERIES,
  CSS_TARGETS,
  PREFIXED_PROPS,
  type BrowserslistQuery,
  type CssTarget,
  type PrefixRules,
  type PrefixedProp,
  type Vendor,
} from './prefixData'

export type CssNode =
  | { type: 'rule'; selector: string; children: CssNode[] }
  | { type: 'at'; name: string; params: string; children: CssNode[] | null }
  | { type: 'decl'; prop: string; value: string }

// ---------------------------------------------------------------------------
// Análisis

/** Quita los comentarios /* … *\/ (y // si es Sass) respetando las cadenas */
export function stripComments(text: string, lineComments = false): string {
  let out = ''
  let quote: string | null = null
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (quote) {
      out += c
      if (c === '\\') out += text[++i] ?? ''
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'") {
      quote = c
      out += c
      continue
    }
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      i = end === -1 ? text.length : end + 1
      continue
    }
    if (lineComments && c === '/' && text[i + 1] === '/' && text[i - 1] !== ':') {
      const end = text.indexOf('\n', i)
      i = end === -1 ? text.length : end - 1
      continue
    }
    out += c
  }
  return out
}

export function parseCss(text: string, lineComments = false): CssNode[] {
  const src = stripComments(text, lineComments)
  let i = 0
  const parseBlock = (): CssNode[] => {
    const nodes: CssNode[] = []
    let buf = ''
    let depth = 0
    let quote: string | null = null
    const flush = () => {
      const t = buf.trim()
      buf = ''
      if (!t) return
      if (t.startsWith('@')) {
        const [, name = '', params = ''] = /^@([\w-]+)\s*([\s\S]*)$/.exec(t) ?? []
        nodes.push({ type: 'at', name, params: params.trim(), children: null })
        return
      }
      const colon = t.indexOf(':')
      if (colon > 0) {
        nodes.push({
          type: 'decl',
          prop: t.slice(0, colon).trim(),
          value: t.slice(colon + 1).trim(),
        })
      }
    }
    while (i < src.length) {
      const c = src[i++]!
      if (quote) {
        buf += c
        if (c === quote) quote = null
        continue
      }
      if (c === '"' || c === "'") {
        quote = c
        buf += c
        continue
      }
      if (c === '(') depth++
      if (c === ')') depth--
      if (depth > 0) {
        buf += c
        continue
      }
      if (c === ';') {
        flush()
      } else if (c === '{') {
        const head = buf.trim()
        buf = ''
        const children = parseBlock()
        if (head.startsWith('@')) {
          const [, name = '', params = ''] = /^@([\w-]+)\s*([\s\S]*)$/.exec(head) ?? []
          nodes.push({ type: 'at', name, params: params.trim(), children })
        } else {
          nodes.push({ type: 'rule', selector: head.replace(/\s+/g, ' '), children })
        }
      } else if (c === '}') {
        flush()
        return nodes
      } else {
        buf += c
      }
    }
    flush()
    return nodes
  }
  return parseBlock()
}

// ---------------------------------------------------------------------------
// Anidamiento

/** Separa por comas de primer nivel */
export function splitList(s: string): string[] {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const c of s) {
    if (c === '(' || c === '[') depth++
    if (c === ')' || c === ']') depth--
    if (c === ',' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
    } else cur += c
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

export function resolveSelector(child: string, parent: string | null): string {
  if (parent === null) return child
  const out: string[] = []
  for (const p of splitList(parent)) {
    for (const c of splitList(child)) {
      out.push(c.includes('&') ? c.replace(/&/g, p) : `${p} ${c}`)
    }
  }
  return out.join(', ')
}

/** Deshace el anidamiento: cada regla queda con su selector completo */
export function flattenNesting(nodes: CssNode[], parent: string | null = null): CssNode[] {
  const out: CssNode[] = []
  const decls = nodes.filter((n) => n.type === 'decl')
  if (parent !== null && decls.length > 0) {
    out.push({ type: 'rule', selector: parent, children: decls })
  } else if (parent === null) {
    out.push(...decls)
  }
  for (const n of nodes) {
    if (n.type === 'rule') {
      out.push(...flattenNesting(n.children, resolveSelector(n.selector, parent)))
    } else if (n.type === 'at') {
      out.push(
        n.children === null
          ? n
          : { ...n, children: flattenNesting(n.children, isConditional(n) ? parent : null) },
      )
    }
  }
  return out
}

const isConditional = (n: { name: string }) =>
  ['media', 'supports', 'container', 'layer'].includes(n.name)

/** ¿Hay reglas anidadas? */
export function hasNesting(nodes: CssNode[], inRule = false): boolean {
  return nodes.some(
    (n) =>
      (n.type === 'rule' && (inRule || hasNesting(n.children, true))) ||
      (n.type === 'at' && n.children !== null && hasNesting(n.children, inRule)),
  )
}

// ---------------------------------------------------------------------------
// Escritura

export function serializeCss(nodes: CssNode[], blankLines = true, indent = ''): string {
  const parts = nodes.map((n) => {
    if (n.type === 'decl') return `${indent}${n.prop}: ${n.value};`
    if (n.type === 'at' && n.children === null) return `${indent}@${n.name} ${n.params};`
    const head = n.type === 'rule' ? n.selector : `@${n.name} ${n.params}`
    const body = serializeCss(n.children ?? [], false, `${indent}  `)
    return `${indent}${head} {\n${body}\n${indent}}`
  })
  return parts.join(blankLines && indent === '' ? '\n\n' : '\n')
}

// ---------------------------------------------------------------------------
// Prefijos

const VENDOR_RE = /^-(webkit|moz|ms|o)-/

function prefixesFor(rules: PrefixRules, prop: string, value: string): Vendor[] {
  if (!(PREFIXED_PROPS as readonly string[]).includes(prop)) return []
  if (prop === 'background-clip' && value.trim() !== 'text') return []
  return [...(rules.props[prop as PrefixedProp] ?? [])]
}

/**
 * Autoprefixer simulado sobre el texto: añade las líneas con prefijo justo antes de cada
 * declaración y respeta el formato original (con la alineación «en cascada» de Autoprefixer).
 */
export function autoprefix(text: string, query: BrowserslistQuery | PrefixRules): string {
  const rules: PrefixRules = typeof query === 'string' ? BROWSERSLIST_QUERIES[query].rules : query
  const lines = text.split('\n')
  const out: string[] = []
  for (const line of lines) {
    const own = /^(\s*)([a-z-]+)\s*:\s*([^;{}]+?)\s*;\s*$/.exec(line)
    if (own) {
      const [, indent = '', prop = '', value = ''] = own
      if (prop === 'display' && value === 'flex' && rules.oldFlexbox) {
        out.push(`${indent}display: -webkit-box;`, `${indent}display: -ms-flexbox;`, line)
        continue
      }
      const vendors = prefixesFor(rules, prop, value)
      if (vendors.length > 0) {
        const width = Math.max(...vendors.map((v) => v.length))
        for (const v of vendors) {
          out.push(`${indent}${' '.repeat(width - v.length)}${v}${prop}: ${value};`)
        }
        out.push(`${indent}${' '.repeat(width)}${prop}: ${value};`)
        continue
      }
      out.push(line)
      continue
    }
    // Declaraciones en la misma línea que otras: sin alineación
    out.push(
      line.replace(
        /(?<=(?:^|[{;])\s*)([a-z-]+)\s*:\s*([^;{}]+?)\s*;/g,
        (all, prop: string, value: string) => {
          if (prop === 'display' && value === 'flex' && rules.oldFlexbox) {
            return `display: -webkit-box; display: -ms-flexbox; display: flex;`
          }
          const vendors = prefixesFor(rules, prop, value)
          if (vendors.length === 0) return all
          return `${vendors.map((v) => `${v}${prop}: ${value}; `).join('')}${prop}: ${value};`
        },
      ),
    )
  }
  return out.join('\n')
}

// ---------------------------------------------------------------------------
// Minificación (Lightning CSS en Vite 8)

/**
 * Orden en que Lightning CSS escribe las propiedades que agrupa por familias; el resto
 * sale en su orden original y antes que estas. Deducido de salidas reales.
 */
const HANDLER_ORDER: [string, RegExp][] = [
  ['background', /^background(-|$)/],
  ['border', /^border(-|$)/],
  ['outline', /^outline(-|$)/],
  ['flex', /^flex(-|$)/],
  ['grid', /^grid(-|$)/],
  ['align', /^(align|justify|place)-|^(row-|column-)?gap$/],
  ['size', /^(min-|max-)?(width|height)$|^box-sizing$|^aspect-ratio$/],
  ['margin', /^margin(-|$)/],
  ['padding', /^padding(-|$)/],
  ['font', /^font(-|$)|^line-height$/],
  ['text', /^text-decoration(-|$)|^text-emphasis(-|$)/],
  ['list', /^list-style(-|$)/],
  ['transition', /^transition(-|$)/],
  ['animation', /^animation(-|$)/],
  ['display', /^display$/],
  ['position', /^position$/],
  ['inset', /^(top|right|bottom|left|inset)$/],
  ['overflow', /^overflow(-|$)/],
  ['transform', /^transform(-|$)/],
  ['shadow', /^box-shadow$/],
  ['mask', /^mask(-|$)/],
]

function handlerIndex(prop: string): number {
  const bare = prop.replace(VENDOR_RE, '')
  const i = HANDLER_ORDER.findIndex(([, re]) => re.test(bare))
  return i
}

function hex2(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0')
}

/** Valores más cortos, como Lightning CSS */
export function minifyValue(value: string): string {
  let v = value.trim().replace(/\s+/g, ' ')
  v = v
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s*,\s*/g, ',')
  v = v.replace(
    /\brgba?\(\s*(\d+)\s*,?\s*(\d+)\s*,?\s*(\d+)\s*(?:[,/]\s*([\d.]+)\s*)?\)/gi,
    (_m, r, g, b, a) => {
      const alpha = a === undefined ? '' : hex2(parseFloat(a) * 255)
      return `#${hex2(+r)}${hex2(+g)}${hex2(+b)}${alpha === 'ff' ? '' : alpha}`
    },
  )
  v = v.replace(/\btransparent\b/gi, '#0000')
  v = v.replace(/\bwhite\b/gi, '#fff').replace(/\bblack\b/gi, '#000')
  v = v.replace(
    /#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3(?:([0-9a-f])\4)?\b/gi,
    (_m, a, b, c, d) => `#${a}${b}${c}${d ?? ''}`,
  )
  v = v.replace(/#[0-9A-F]+\b/g, (h) => h.toLowerCase())
  v = v.replace(/(^|[\s,(:])0\.(\d)/g, '$1.$2')
  v = v.replace(/(^|[\s,(:])-0\.(\d)/g, '$1-.$2')
  return v
}

function minifySelector(sel: string): string {
  return (
    sel
      .replace(/\s*([>+~,])\s*/g, '$1')
      .replace(/\s+/g, ' ')
      // [atributo="valor"] pierde las comillas si el valor es un identificador válido
      .replace(/(\[[\w-]+[~|^$*]?=)(["'])(-?[a-zA-Z_][\w-]*)\2(\s*[is])?\]/g, '$1$3$4]')
      .trim()
  )
}

function minifyParams(name: string, params: string, rules: PrefixRules): string {
  const p = params
    .replace(/\s*:\s*/g, ':')
    .replace(/\s+/g, ' ')
    .trim()
  if (name !== 'supports') return p
  // Lightning CSS también pregunta por la versión con prefijo si el objetivo la necesita
  return p.replace(
    /\(([a-z-]+):([^()]*(?:\([^()]*\))?[^()]*)\)/g,
    (all, prop: string, value: string) => {
      const vendors = prefixesFor(rules, prop, value)
      if (vendors.length === 0) return all
      const options = [
        ...vendors.map((v) => `(${v}${prop}:${minifyValue(value)})`),
        `(${prop}:${minifyValue(value)})`,
      ]
      return `(${options.join(' or ')})`
    },
  )
}

/** Quita los prefijos conocidos y pone los que necesita el objetivo, en el orden de Lightning */
function lightningDecls(decls: { prop: string; value: string }[], rules: PrefixRules) {
  // Una propiedad repetida se queda con su último valor: los objetivos del curso entienden
  // los valores modernos (oklch, rgb con /…), así que el respaldo anterior sobra
  const last = new Map(decls.map((d, i) => [d.prop, i]))
  const clean = decls.filter((d, i) => {
    if (last.get(d.prop) !== i) return false
    const bare = d.prop.replace(VENDOR_RE, '')
    if (d.prop !== bare && (PREFIXED_PROPS as readonly string[]).includes(bare)) return false
    if (d.prop === 'display' && /^-(webkit|ms)-/.test(d.value)) return false
    return true
  })
  const expanded = clean.flatMap((d) => [
    ...prefixesFor(rules, d.prop, d.value).map((v) => ({ prop: v + d.prop, value: d.value })),
    d,
  ])
  // Los valores con var() no se pueden analizar: Lightning CSS los deja en su sitio
  const group = (d: { prop: string; value: string }) =>
    d.value.includes('var(') ? -1 : handlerIndex(d.prop)
  const immediate = expanded.filter((d) => group(d) === -1)
  const grouped = HANDLER_ORDER.flatMap((_, i) => expanded.filter((d) => group(d) === i))
  return [...immediate, ...grouped]
}

function minifyNodes(nodes: CssNode[], rules: PrefixRules, nested: boolean): string {
  const decls = lightningDecls(
    nodes.filter((n): n is Extract<CssNode, { type: 'decl' }> => n.type === 'decl'),
    rules,
  ).map((d) => `${d.prop}:${minifyValue(d.value)}`)
  const blocks = nodes
    .filter((n) => n.type !== 'decl')
    .map((n) => {
      if (n.type === 'at') {
        if (n.children === null) return `@${n.name} ${n.params};`
        return `@${n.name} ${minifyParams(n.name, n.params, rules)}{${minifyNodes(n.children, rules, false)}}`
      }
      const sel = nested && !n.selector.includes('&') ? `& ${n.selector}` : n.selector
      return `${minifySelector(sel)}{${minifyNodes(n.children, rules, true)}}`
    })
  const declText = decls.join(';')
  if (nested || nodes.some((n) => n.type === 'decl')) {
    return declText + (declText && blocks.length > 0 ? ';' : '') + blocks.join('')
  }
  return blocks.join('')
}

/** Minifica como el build de Vite 8 (Lightning CSS) para el objetivo indicado */
export function lightningMinify(css: string, target: CssTarget = 'baseline'): string {
  const t = CSS_TARGETS[target]
  let nodes = parseCss(css)
  if (!t.nesting) nodes = flattenNesting(nodes)
  return minifyNodes(nodes, t.rules, false).replace(/;}/g, '}')
}
