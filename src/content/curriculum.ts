/**
 * Índice del curso: fases y títulos de las 58 lecciones.
 * Es solo el mapa del itinerario. El contenido de cada lección vive en src/lessons/.
 */

export type Track = 'core' | 'advanced'

export interface PhaseInfo {
  id: number
  title: string
  track: Track
}

export interface LessonOutline {
  id: number
  phase: number
  title: string
  optional?: boolean
}

export const PHASES: readonly PhaseInfo[] = [
  { id: 1, title: 'Introducción a Vite', track: 'core' },
  { id: 2, title: 'Primer proyecto y estructura definitiva', track: 'core' },
  { id: 3, title: 'Dev, build y preview', track: 'core' },
  { id: 4, title: 'Git y GitHub esencial', track: 'core' },
  { id: 5, title: 'Publicar en GitHub Pages', track: 'core' },
  { id: 6, title: 'CSS con Vite', track: 'core' },
  { id: 7, title: 'JavaScript', track: 'core' },
  { id: 8, title: 'Imágenes', track: 'core' },
  { id: 9, title: 'Configuración avanzada', track: 'advanced' },
  { id: 10, title: 'Plugins', track: 'advanced' },
  { id: 11, title: 'Arquitectura y organización', track: 'advanced' },
  { id: 12, title: 'Componentes, includes y multipágina', track: 'core' },
  { id: 13, title: 'Calidad y automatización', track: 'advanced' },
  { id: 14, title: 'Rendimiento', track: 'advanced' },
  { id: 15, title: 'Proyecto final', track: 'core' },
]

export const LESSONS: readonly LessonOutline[] = [
  { id: 1, phase: 1, title: '¿Qué es Vite y por qué existe?' },
  { id: 2, phase: 1, title: 'Requisitos y entorno' },
  { id: 3, phase: 2, title: 'Crear el proyecto' },
  { id: 4, phase: 2, title: 'Limpiar la plantilla y fijar la estructura' },
  { id: 5, phase: 2, title: 'Imágenes y comprobación de rutas' },
  { id: 6, phase: 3, title: 'Servidor de desarrollo' },
  { id: 7, phase: 3, title: 'El proceso de build' },
  { id: 8, phase: 3, title: 'Vista previa de producción' },
  { id: 9, phase: 4, title: 'Repositorio local' },
  { id: 10, phase: 4, title: 'GitHub y flujo básico' },
  { id: 11, phase: 4, title: 'Historial y convenciones' },
  { id: 12, phase: 5, title: 'Despliegue manual' },
  { id: 13, phase: 5, title: 'La opción base y las rutas' },
  { id: 14, phase: 5, title: 'Despliegue automático con GitHub Actions' },
  { id: 15, phase: 6, title: 'PostCSS y Autoprefixer' },
  { id: 16, phase: 6, title: 'Browserslist' },
  { id: 17, phase: 6, title: 'Sass', optional: true },
  { id: 18, phase: 6, title: 'Minificación de CSS' },
  { id: 19, phase: 6, title: 'CSS moderno y compatibilidad' },
  { id: 20, phase: 7, title: 'Módulos ES, import.meta.env e import.meta.url' },
  { id: 21, phase: 7, title: 'Minificación automática de JS' },
  { id: 22, phase: 7, title: 'Eliminación de código muerto' },
  { id: 23, phase: 7, title: 'División de código y lazy loading' },
  { id: 24, phase: 8, title: 'Gestión de imágenes' },
  { id: 25, phase: 8, title: 'Optimización automática' },
  { id: 26, phase: 8, title: 'WebP y AVIF' },
  { id: 27, phase: 8, title: 'Imágenes responsive' },
  { id: 28, phase: 9, title: 'El archivo vite.config.js' },
  { id: 29, phase: 9, title: 'Alias de rutas' },
  { id: 30, phase: 9, title: 'Variables de entorno' },
  { id: 31, phase: 9, title: 'Configuración por entorno' },
  { id: 32, phase: 9, title: 'Proxy del servidor y pruebas con Vitest' },
  { id: 33, phase: 10, title: 'El sistema de plugins' },
  { id: 34, phase: 10, title: 'Plugins imprescindibles' },
  { id: 35, phase: 10, title: 'Plugins útiles' },
  { id: 36, phase: 10, title: 'Analizar el peso' },
  { id: 37, phase: 11, title: 'Arquitectura del proyecto' },
  { id: 38, phase: 11, title: 'Convenciones de nombres' },
  { id: 39, phase: 11, title: 'Responsabilidades, mantenimiento y escalabilidad' },
  { id: 40, phase: 12, title: 'Limitaciones del HTML tradicional' },
  { id: 41, phase: 12, title: 'Includes con un plugin' },
  { id: 42, phase: 12, title: 'Componentización básica y reutilización' },
  { id: 43, phase: 12, title: 'Single Page frente a Multi Page' },
  { id: 44, phase: 12, title: 'Rutas amigables', optional: true },
  { id: 45, phase: 12, title: 'Menús y navegación' },
  { id: 46, phase: 13, title: 'ESLint' },
  { id: 47, phase: 13, title: 'Prettier' },
  { id: 48, phase: 13, title: 'Husky y hooks de Git' },
  { id: 49, phase: 13, title: 'lint-staged' },
  { id: 50, phase: 13, title: 'Comprobaciones en integración continua' },
  { id: 51, phase: 14, title: 'Compresión Gzip y Brotli' },
  { id: 52, phase: 14, title: 'Caché y rendimiento' },
  { id: 53, phase: 14, title: 'Lighthouse' },
  { id: 54, phase: 14, title: 'Core Web Vitals' },
  { id: 55, phase: 15, title: 'Construcción de la landing multipágina' },
  { id: 56, phase: 15, title: 'Build optimizada' },
  { id: 57, phase: 15, title: 'Publicación automática' },
  { id: 58, phase: 15, title: 'Checklist profesional' },
]

export const TOTAL_LESSONS = LESSONS.length

export function getOutline(id: number): LessonOutline | undefined {
  return LESSONS.find((l) => l.id === id)
}

export function getPhase(id: number): PhaseInfo | undefined {
  return PHASES.find((p) => p.id === id)
}

export function lessonsOfPhase(phaseId: number): LessonOutline[] {
  return LESSONS.filter((l) => l.phase === phaseId)
}
