/**
 * Sass simulado: variables, anidamiento con &, mixins con parámetros y rgba($color, alfa).
 * La salida imita el estilo «expanded» de Dart Sass (sass-embedded 1.108).
 * No es un compilador completo: lo que no reconoce lo deja tal cual.
 */
import { flattenNesting, parseCss, serializeCss, splitList, type CssNode } from './css'

export class SassError extends Error {}

interface Mixin {
  params: { name: string; fallback?: string }[]
  body: CssNode[]
}

function hexToRgb(hex: string): [number, number, number] | null {
  let h = hex.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

export function compileSass(source: string): string {
  const vars = new Map<string, string>()
  const mixins = new Map<string, Mixin>()

  const substitute = (value: string, scope: Map<string, string>): string => {
    let v = value.replace(/\$[\w-]+/g, (name) => {
      const found = scope.get(name) ?? vars.get(name)
      if (found === undefined) throw new SassError(`Undefined variable: ${name}`)
      return found
    })
    v = v.replace(/\brgba\(\s*(#[0-9a-f]{3,6})\s*,\s*([\d.]+)\s*\)/gi, (all, hex: string, a) => {
      const rgb = hexToRgb(hex)
      return rgb ? `rgba(${rgb.join(', ')}, ${a})` : all
    })
    return v
  }

  const evaluate = (nodes: CssNode[], scope: Map<string, string>): CssNode[] => {
    const out: CssNode[] = []
    for (const n of nodes) {
      if (n.type === 'decl') {
        if (n.prop.startsWith('$')) {
          const value = substitute(n.value.replace(/\s*!default\s*$/, ''), scope)
          scope.set(n.prop, value)
          continue
        }
        out.push({ ...n, value: substitute(n.value, scope) })
      } else if (n.type === 'rule') {
        out.push({ ...n, children: evaluate(n.children, new Map(scope)) })
      } else if (n.name === 'mixin' && n.children) {
        const [, name = '', params = ''] = /^([\w-]+)\s*(?:\(([^)]*)\))?/.exec(n.params) ?? []
        mixins.set(name, {
          params: splitList(params).map((p) => {
            const [pname = '', fallback] = p.split(':').map((s) => s.trim())
            return { name: pname, fallback }
          }),
          body: n.children,
        })
      } else if (n.name === 'include') {
        const [, name = '', args = ''] = /^([\w-]+)\s*(?:\(([\s\S]*)\))?/.exec(n.params) ?? []
        const mixin = mixins.get(name)
        if (!mixin) throw new SassError(`Undefined mixin: ${name}`)
        const values = splitList(args).map((a) => substitute(a, scope))
        const inner = new Map(scope)
        mixin.params.forEach((p, i) => {
          const value =
            values[i] ?? (p.fallback !== undefined ? substitute(p.fallback, scope) : undefined)
          if (value === undefined) throw new SassError(`Missing argument ${p.name}.`)
          inner.set(p.name, value)
        })
        out.push(...evaluate(mixin.body, inner))
      } else {
        out.push({ ...n, children: n.children ? evaluate(n.children, new Map(scope)) : null })
      }
    }
    return out
  }

  const tree = evaluate(parseCss(source, true), vars)
  return `${serializeCss(flattenNesting(tree), false)}\n`
}
