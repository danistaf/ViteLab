/**
 * Hash de contenido con el mismo formato que usa Vite en los nombres de archivo:
 * 8 caracteres del alfabeto base64url (p. ej. index-CsUDhMuy.css).
 * No es el mismo algoritmo que Vite: solo reproduce la idea de que
 * el mismo contenido da el mismo hash y un cambio da otro distinto.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

export function contentHash(content: string): string {
  // Dos FNV-1a de 32 bits con semillas distintas → 64 bits
  let h1 = 0x811c9dc5
  let h2 = 0x01000193 ^ 0x5bd1e995
  for (let i = 0; i < content.length; i++) {
    const c = content.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193)
    h2 = Math.imul(h2 ^ c, 0x01000193 + 2 * i + 1)
  }
  let out = ''
  let a = h1 >>> 0
  let b = h2 >>> 0
  for (let i = 0; i < 8; i++) {
    const idx = (a ^ (b >>> 3)) & 63
    out += ALPHABET[idx]
    a = Math.imul(a ^ (a >>> 6), 0x2c1b3c6d) >>> 0
    b = Math.imul(b ^ (b >>> 5), 0x297a2d39) >>> 0
  }
  return out
}
