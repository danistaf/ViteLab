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
  /** Minutos estimados de la lección (iguales a los de sus notas de presentador) */
  minutes: number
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
  { id: 1, phase: 1, title: '¿Qué es Vite y por qué existe?', minutes: 8 },
  { id: 2, phase: 1, title: 'Requisitos y entorno', minutes: 6 },
  { id: 3, phase: 2, title: 'Crear el proyecto', minutes: 8 },
  { id: 4, phase: 2, title: 'Limpiar la plantilla y fijar la estructura', minutes: 12 },
  { id: 5, phase: 2, title: 'Imágenes y comprobación de rutas', minutes: 10 },
  { id: 6, phase: 3, title: 'Servidor de desarrollo', minutes: 12 },
  { id: 7, phase: 3, title: 'El proceso de build', minutes: 10 },
  { id: 8, phase: 3, title: 'Vista previa de producción', minutes: 8 },
  { id: 9, phase: 4, title: 'Repositorio local', minutes: 10 },
  { id: 10, phase: 4, title: 'GitHub y flujo básico', minutes: 12 },
  { id: 11, phase: 4, title: 'Historial y convenciones', minutes: 10 },
  { id: 12, phase: 5, title: 'Despliegue manual', minutes: 8 },
  { id: 13, phase: 5, title: 'La opción base y las rutas', minutes: 12 },
  { id: 14, phase: 5, title: 'Despliegue automático con GitHub Actions', minutes: 12 },
  { id: 15, phase: 6, title: 'PostCSS y Autoprefixer', minutes: 10 },
  { id: 16, phase: 6, title: 'Browserslist', minutes: 12 },
  { id: 17, phase: 6, title: 'Sass', optional: true, minutes: 10 },
  { id: 18, phase: 6, title: 'Minificación de CSS', minutes: 8 },
  { id: 19, phase: 6, title: 'CSS moderno y compatibilidad', minutes: 12 },
  { id: 20, phase: 7, title: 'Módulos ES, import.meta.env e import.meta.url', minutes: 12 },
  { id: 21, phase: 7, title: 'Minificación automática de JS', minutes: 10 },
  { id: 22, phase: 7, title: 'Eliminación de código muerto', minutes: 10 },
  { id: 23, phase: 7, title: 'División de código y lazy loading', minutes: 12 },
  { id: 24, phase: 8, title: 'Gestión de imágenes', minutes: 10 },
  { id: 25, phase: 8, title: 'Optimización automática', minutes: 12 },
  { id: 26, phase: 8, title: 'WebP y AVIF', minutes: 12 },
  { id: 27, phase: 8, title: 'Imágenes responsive', minutes: 12 },
  { id: 28, phase: 9, title: 'El archivo vite.config.js', minutes: 12 },
  { id: 29, phase: 9, title: 'Alias de rutas', minutes: 12 },
  { id: 30, phase: 9, title: 'Variables de entorno', minutes: 15 },
  { id: 31, phase: 9, title: 'Configuración por entorno', minutes: 15 },
  { id: 32, phase: 9, title: 'Proxy del servidor y pruebas con Vitest', minutes: 20 },
  { id: 33, phase: 10, title: 'El sistema de plugins', minutes: 20 },
  { id: 34, phase: 10, title: 'Plugins imprescindibles', minutes: 15 },
  { id: 35, phase: 10, title: 'Plugins útiles', minutes: 15 },
  { id: 36, phase: 10, title: 'Analizar el peso', minutes: 15 },
  { id: 37, phase: 11, title: 'Arquitectura del proyecto', minutes: 25 },
  { id: 38, phase: 11, title: 'Convenciones de nombres', minutes: 15 },
  { id: 39, phase: 11, title: 'Responsabilidades, mantenimiento y escalabilidad', minutes: 15 },
  { id: 40, phase: 12, title: 'Limitaciones del HTML tradicional', minutes: 10 },
  { id: 41, phase: 12, title: 'Includes con un plugin', minutes: 15 },
  { id: 42, phase: 12, title: 'Componentización básica y reutilización', minutes: 12 },
  { id: 43, phase: 12, title: 'Single Page frente a Multi Page', minutes: 15 },
  { id: 44, phase: 12, title: 'Rutas amigables', optional: true, minutes: 12 },
  { id: 45, phase: 12, title: 'Menús y navegación', minutes: 15 },
  { id: 46, phase: 13, title: 'ESLint', minutes: 20 },
  { id: 47, phase: 13, title: 'Prettier', minutes: 15 },
  { id: 48, phase: 13, title: 'Husky y hooks de Git', minutes: 15 },
  { id: 49, phase: 13, title: 'lint-staged', minutes: 15 },
  { id: 50, phase: 13, title: 'Comprobaciones en integración continua', minutes: 15 },
  { id: 51, phase: 14, title: 'Compresión Gzip y Brotli', minutes: 20 },
  { id: 52, phase: 14, title: 'Caché y rendimiento', minutes: 15 },
  { id: 53, phase: 14, title: 'Lighthouse', minutes: 20 },
  { id: 54, phase: 14, title: 'Core Web Vitals', minutes: 20 },
  { id: 55, phase: 15, title: 'Construcción de la landing multipágina', minutes: 20 },
  { id: 56, phase: 15, title: 'Build optimizada', minutes: 15 },
  { id: 57, phase: 15, title: 'Publicación automática', minutes: 15 },
  { id: 58, phase: 15, title: 'Checklist profesional', minutes: 15 },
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
