/**
 * Ayudas de datos para describir instantáneas del proyecto en las lecciones.
 * Solo construyen objetos ProjectSnapshot a partir del contenido real capturado.
 */
import { NODE_MODULES_PACKAGES, packageLockStub } from '../../content/realOutputs'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import type { ProjectSnapshot } from '../../engine/types'

/** Archivos que crea `npm create vite@latest <name> -- --template vanilla` */
export function vanillaTemplate(name: string): ProjectSnapshot {
  return Object.fromEntries(
    Object.entries(VANILLA_TEMPLATE).map(([path, entry]) => [
      path,
      entry.kind === 'text'
        ? { kind: 'text', content: entry.content.replaceAll('__NAME__', name) }
        : entry,
    ]),
  )
}

/** Lo que añade `npm install`: node_modules/ y package-lock.json */
export function installArtifacts(name: string): ProjectSnapshot {
  return {
    ...Object.fromEntries(
      NODE_MODULES_PACKAGES.map((p) => [`node_modules/${p}`, { kind: 'dir' as const }]),
    ),
    'package-lock.json': { kind: 'text', content: packageLockStub(name) },
  }
}
