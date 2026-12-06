import { lightningMinify } from '../../engine/css/css'
import type { Lesson } from '../../engine/types'
import { COURSE_ACCENT, MENU_CSS_SUPPORTS, courseStyleCss } from '../shared/projects'

const STYLE_WITH_SUPPORTS = courseStyleCss(COURSE_ACCENT) + MENU_CSS_SUPPORTS

const FALLBACK_EXAMPLE = `h1 {
  color: #fff;
  color: oklch(98% 0.01 290);
}`

/**
 * Lección 19 · CSS moderno y compatibilidad
 *
 * Hechos usados (5 dic 2026):
 * - Soporte según caniuse-lite 1.0.30001830: backdrop-filter sin prefijo en Safari 18
 *   (con -webkit- desde la 9), Firefox 103; oklch() en Chrome 111, Firefox 113, Safari 15.
 * - Build real de Vite 8.4.1: @supports (backdrop-filter…) pasa a preguntar también por
 *   -webkit-backdrop-filter; un color de respaldo antes de oklch() desaparece porque todos
 *   los objetivos por defecto entienden oklch().
 */
export const lesson19: Lesson = {
  id: 19,
  phase: 6,
  title: 'CSS moderno y compatibilidad',
  track: 'core',
  objective:
    'Usar CSS moderno sin dejar atrás a navegadores que no lo entienden, con valores de respaldo y @supports.',
  steps: [
    {
      text: 'No todos los navegadores entienden todo el CSS. Elige un navegador en la tabla y mira qué entiende de tu hoja y qué hace el build con cada cosa.',
      visual: 'supports-check',
    },
    {
      text: 'Un navegador ignora la declaración que no entiende y se queda con la anterior. Por eso un valor de respaldo va primero y el moderno después: color: #fff; y luego color: oklch(…).',
    },
    {
      text: 'Curiosidad del build: si todos los navegadores objetivo entienden el valor moderno, Lightning CSS quita el respaldo porque sobra. Con oklch() pasa eso: Chrome 111, Firefox 114 y Safari 16.4 lo entienden.',
    },
    {
      text: '@supports aplica un bloque solo si el navegador entiende una propiedad: @supports (backdrop-filter: blur(8px)) { … }. Sirve para dejar un estilo seguro por defecto y mejorar la página donde se puede.',
      visual: 'supports-check',
    },
  ],
  startState: { from: 'lesson-end', lesson: 18 },
  endState: {
    from: 'lesson-start',
    lesson: 19,
    run: [{ type: 'write', path: 'src/css/style.css', content: STYLE_WITH_SUPPORTS }],
  },
  demo: {
    type: 'compare',
    left: { label: 'Respaldo + oklch()', filename: 'src/css/style.css', content: FALLBACK_EXAMPLE },
    right: {
      label: 'Después del build',
      filename: 'dist/assets/index-….css',
      content: lightningMinify(FALLBACK_EXAMPLE),
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'src/css/style.css',
    prompt:
      'En un navegador sin backdrop-filter (Firefox anterior a la 103, por ejemplo) el menú translúcido apenas se distingue. Deja en .menu un fondo opaco, background: var(--color-texto);, y pon el translúcido, rgb(255 255 255 / 0.15), dentro de @supports (backdrop-filter: blur(8px)).',
    validator:
      'matches:\\.menu\\s*\\{[^}]*background\\s*:\\s*var\\(--color-texto\\) && matches:@supports\\s*\\(\\s*backdrop-filter\\s*:[^{]*\\{\\s*\\.menu\\s*\\{[^}]*rgb\\(255 255 255 / 0\\.15\\) && dev-css-contains:@supports',
    hints: [
      'En la regla .menu, cambia el background por var(--color-texto).',
      'Debajo de la regla .menu, abre un bloque @supports (backdrop-filter: blur(8px)) { … }.',
      'Dentro del bloque: .menu { background: rgb(255 255 255 / 0.15); }',
    ],
    solution: {
      explanation:
        'Todos los navegadores ven el menú con fondo opaco. Los que entienden backdrop-filter aplican además el bloque @supports con el fondo translúcido y el desenfoque. Al construir, Vite añade a la pregunta la versión -webkit- para Safari 16.4.',
      actions: [{ type: 'write', path: 'src/css/style.css', content: STYLE_WITH_SUPPORTS }],
    },
  },
  verification: [
    {
      question: 'Un navegador encuentra una propiedad que no entiende. ¿Qué hace?',
      options: [
        'Deja de leer toda la hoja de estilos',
        'Ignora esa declaración y sigue con las demás',
        'Muestra un error al visitante',
      ],
      answer: 1,
      explanation: 'Por eso funcionan los respaldos: la declaración anterior sigue valiendo.',
      hints: [
        'Vuelve al paso 2.',
        'CSS es tolerante.',
        'Piensa en color: #fff; seguido de oklch().',
      ],
    },
    {
      question: '¿Cuándo se aplica el bloque @supports (backdrop-filter: blur(8px)) { … }?',
      options: ['Solo si el navegador entiende backdrop-filter', 'Siempre', 'Solo en el build'],
      answer: 0,
      explanation: '@supports pregunta al navegador si entiende la declaración entre paréntesis.',
      hints: ['Vuelve al paso 4.', 'Es una pregunta.', 'Supports significa «admite».'],
    },
    {
      question:
        'Escribes color: #fff; color: oklch(98% 0.01 290);. En dist/ desaparece #fff. ¿Por qué?',
      options: [
        'Es un fallo del build',
        'Todos los navegadores objetivo del build entienden oklch(), así que el respaldo sobra',
        'Porque #fff no es un color válido',
      ],
      answer: 1,
      explanation:
        'Lightning CSS solo conserva lo que necesitan los navegadores de build.cssTarget. Si necesitas navegadores más antiguos, amplía build.cssTarget.',
      hints: ['Mira la demostración.', 'Vuelve al paso 3.', '¿Qué navegadores son los objetivos?'],
    },
  ],
  presenter: {
    keyIdea:
      'CSS moderno con red de seguridad: respaldo primero y @supports para mejorar donde se pueda. El build adapta ambos a build.cssTarget.',
    liveDemo:
      'En la tabla, cambia entre Safari 16.4, Safari 15 y Firefox 102 y comenta qué cambia. Haz el reto y enseña en la vista previa que el menú sigue legible.',
    commonMistake:
      'Poner el respaldo después del valor moderno (lo pisa), o meter dentro de @supports estilos que deberían valer siempre.',
    minutes: 12,
  },
  unlocks: 20,
}
