/**
 * Datos técnicos que dependen de la versión de Vite.
 * NO inventar: el presentador los rellena tras consultar la documentación oficial (vite.dev).
 * Mientras un valor sea null, la interfaz lo muestra como "pendiente de verificar".
 */
export interface VersionInfo {
  /** Versión de Vite con la que se ha verificado el curso, p. ej. "8.4" */
  vite: string | null
  /** Versión mínima de Node que exige esa versión de Vite */
  nodeMin: string | null
  /** Empaquetador que usa Vite para el build */
  bundler: string | null
  /** Minificador de JS por defecto */
  jsMinifier: string | null
  /** Minificador de CSS por defecto */
  cssMinifier: string | null
  /** Fecha ISO de la última verificación */
  verifiedAt: string | null
}

export const VERSIONS: VersionInfo = {
  vite: null,
  nodeMin: null,
  bundler: null,
  jsMinifier: null,
  cssMinifier: null,
  verifiedAt: null,
}
