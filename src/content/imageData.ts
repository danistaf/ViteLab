/**
 * Pesos reales de las imágenes del curso, medidos el 6 dic 2026 con sharp 0.35.6 (el mismo
 * que usan vite-imagetools 12.0.2 y vite-plugin-image-optimizer 2.0.3) sobre los archivos
 * del proyecto de prueba: portada.jpg (1600×900, 260 045 bytes), logo.png (128×128,
 * 6214 bytes) y favicon.svg (9523 bytes).
 *
 * Solo hay datos para esas imágenes. Para cualquier otra, el simulador estima y lo indica.
 */
import type { ImageFormat } from '../engine/types'

export const PORTADA_PATH = 'src/assets/images/portada.jpg'
export const PORTADA = {
  kind: 'image',
  format: 'jpg',
  bytes: 260045,
  width: 1600,
  height: 900,
  alt: 'Atardecer sobre unas colinas',
  preview: 'curso/portada.webp',
} as const

/** Peso de portada.jpg a 1600 px en cada formato y calidad (sharp, resto de opciones por defecto) */
export const PORTADA_QUALITY: Record<'jpg' | 'webp' | 'avif', Record<number, number>> = {
  jpg: { 100: 516730, 90: 247833, 75: 75957, 60: 38653, 50: 27991, 30: 15108 },
  webp: { 90: 198100, 80: 54696, 75: 28674, 60: 14150, 50: 10154, 30: 7918 },
  avif: { 90: 242379, 75: 154534, 60: 25350, 50: 13082, 30: 3631 },
}

/** Calidad por defecto de sharp (y de vite-imagetools) para cada formato */
export const DEFAULT_QUALITY: Record<'jpg' | 'webp' | 'avif' | 'png', number> = {
  jpg: 80,
  webp: 80,
  avif: 50,
  png: 100,
}

/** WebP de portada.jpg generados por vite-imagetools (calidad 80) según el ancho */
export const PORTADA_WEBP_WIDTHS: Record<number, number> = { 480: 2886, 960: 7096, 1600: 54696 }

/** JPEG calidad 75 de portada.jpg redimensionada (para la comparación de srcset) */
export const PORTADA_JPG75_WIDTHS: Record<number, number> = { 480: 5604, 960: 19307, 1600: 75957 }

export interface KnownOptimization {
  format: ImageFormat
  bytes: number
  /** Peso tras pasar por vite-plugin-image-optimizer con sus opciones por defecto (sin pérdida) */
  lossless: number
}

/**
 * Resultado de vite-plugin-image-optimizer con las opciones por defecto (sin pérdida):
 * PNG calidad 100, SVGO y WebP lossless. Las WebP sin pérdida pesan mucho más que las
 * originales, así que el plugin las deja como estaban («skipped»).
 */
export const KNOWN_LOSSLESS: KnownOptimization[] = [
  { format: 'png', bytes: 6214, lossless: 2138 },
  { format: 'jpg', bytes: 260045, lossless: 516730 },
  { format: 'svg', bytes: 9523, lossless: 9522 },
  { format: 'webp', bytes: 2886, lossless: 26230 },
  { format: 'webp', bytes: 7096, lossless: 57568 },
  { format: 'webp', bytes: 54696, lossless: 663898 },
]

/** Recortes reales de 480×270 px de portada.jpg en public/curso/, con su peso en bytes */
export const PORTADA_CROPS: Record<'jpg' | 'webp' | 'avif', Record<number, number>> = {
  jpg: { 30: 2086, 50: 3295, 75: 8005, 90: 20434 },
  webp: { 30: 1016, 50: 1308, 75: 2900, 90: 17970 },
  avif: { 30: 960, 50: 2235, 75: 13311, 90: 32600 },
}
