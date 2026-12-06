/**
 * Versiones reales de las imágenes del curso para la vista previa.
 * Van incrustadas (data:) porque el iframe de la vista previa tiene un origen opaco
 * (sandbox sin allow-same-origin) y el navegador no le deja cargar archivos de localhost.
 * portada.webp es portada.jpg a 960 px (7096 bytes); logo.png es el original (6214 bytes).
 */
import logo from '../assets/curso/logo.png?inline'
import portada from '../assets/curso/portada.webp?inline'

export const PREVIEW_IMAGES: Record<string, string> = {
  'curso/logo.png': logo,
  'curso/portada.webp': portada,
}
