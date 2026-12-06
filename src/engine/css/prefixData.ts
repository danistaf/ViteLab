/**
 * Prefijos de navegador observados el 5 dic 2026 con herramientas reales:
 * Autoprefixer 10.7.1 (Browserslist 4.29.6, caniuse-lite 1.0.30001830) y
 * Lightning CSS 1.33.0 dentro de Vite 8.4.1 (minificación del build).
 *
 * Solo cubre un conjunto cerrado de propiedades, las que usa el curso.
 * El resto de propiedades se deja tal cual: la simulación lo indica.
 */

export type Vendor = '-webkit-' | '-moz-' | '-ms-'

/** Propiedades con prefijo en la simulación */
export const PREFIXED_PROPS = [
  'user-select',
  'backdrop-filter',
  'background-clip',
  'appearance',
  'hyphens',
  'text-size-adjust',
  'mask-image',
] as const
export type PrefixedProp = (typeof PREFIXED_PROPS)[number]

export interface PrefixRules {
  props: Partial<Record<PrefixedProp, Vendor[]>>
  /** display: flex con los valores antiguos (-webkit-box, -ms-flexbox) */
  oldFlexbox?: boolean
}

/** Consultas de Browserslist incluidas en la simulación y su resultado en Autoprefixer */
export const BROWSERSLIST_QUERIES = {
  defaults: {
    label: 'defaults',
    browsers: 34,
    rules: {
      props: {
        'user-select': ['-webkit-', '-moz-'],
        'background-clip': ['-webkit-'],
        appearance: ['-webkit-', '-moz-'],
        'text-size-adjust': ['-webkit-', '-moz-'],
        'mask-image': ['-webkit-'],
      },
    },
  },
  'last 2 versions': {
    label: 'last 2 versions',
    browsers: 30,
    rules: {
      props: {
        'user-select': ['-webkit-', '-moz-', '-ms-'],
        'background-clip': ['-webkit-'],
        appearance: ['-webkit-', '-moz-'],
        hyphens: ['-ms-'],
        'text-size-adjust': ['-webkit-', '-moz-', '-ms-'],
        'mask-image': ['-webkit-'],
      },
      oldFlexbox: true,
    },
  },
  '> 1%': {
    label: '> 1%',
    browsers: 13,
    rules: {
      props: {
        'user-select': ['-webkit-'],
        'text-size-adjust': ['-webkit-'],
      },
    },
  },
  'safari >= 15': {
    label: 'safari >= 15',
    browsers: 36,
    rules: {
      props: {
        'user-select': ['-webkit-'],
        'backdrop-filter': ['-webkit-'],
        appearance: ['-webkit-'],
        hyphens: ['-webkit-'],
        'mask-image': ['-webkit-'],
      },
    },
  },
  'chrome >= 120': {
    label: 'chrome >= 120',
    browsers: 39,
    rules: { props: {} },
  },
  'ie 11': {
    label: 'ie 11',
    browsers: 1,
    rules: {
      props: {
        'user-select': ['-ms-'],
        hyphens: ['-ms-'],
      },
    },
  },
} as const satisfies Record<string, { label: string; browsers: number; rules: PrefixRules }>

export type BrowserslistQuery = keyof typeof BROWSERSLIST_QUERIES

/** Objetivos del build (build.cssTarget) y lo que hace Lightning CSS al minificar */
export const CSS_TARGETS = {
  /** Valor por defecto de Vite 8: 'baseline-widely-available' */
  baseline: {
    label: "'baseline-widely-available' (por defecto)",
    browsers: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    nesting: false,
    rules: {
      props: {
        'user-select': ['-webkit-'],
        'backdrop-filter': ['-webkit-'],
        'background-clip': ['-webkit-'],
        hyphens: ['-webkit-'],
        'text-size-adjust': ['-webkit-', '-moz-'],
        'mask-image': ['-webkit-'],
      },
    },
  },
  modern: {
    label: "['chrome120', 'safari18']",
    browsers: ['chrome120', 'safari18'],
    nesting: true,
    rules: { props: { 'user-select': ['-webkit-'] } },
  },
} as const satisfies Record<
  string,
  { label: string; browsers: readonly string[]; nesting: boolean; rules: PrefixRules }
>

export type CssTarget = keyof typeof CSS_TARGETS

const VENDOR_ORDER: Vendor[] = ['-webkit-', '-moz-', '-ms-']

/**
 * Reglas de Autoprefixer para una consulta: una de las conocidas o varias unidas por comas
 * (Browserslist une los navegadores y Autoprefixer pone un prefijo si alguno lo necesita).
 * null si alguna parte no está en la simulación.
 */
export function queryRules(query: string): PrefixRules | null {
  const parts = query.split(',').map((p) => p.trim())
  if (!parts.every((p) => p in BROWSERSLIST_QUERIES)) return null
  const all = parts.map((p) => BROWSERSLIST_QUERIES[p as BrowserslistQuery].rules as PrefixRules)
  const props: PrefixRules['props'] = {}
  for (const prop of PREFIXED_PROPS) {
    const vendors = VENDOR_ORDER.filter((v) => all.some((r) => r.props[prop]?.includes(v)))
    if (vendors.length > 0) props[prop] = vendors
  }
  return { props, oldFlexbox: all.some((r) => r.oldFlexbox) }
}
