# Hito 0 · Plan de Vite Explorer

Plan sin código. Cuando lo apruebes, empiezo el Hito 1 (esqueleto).

## 1. Arquitectura propuesta

**Stack** (sin sustituciones): Vite 8 + React 19 + TypeScript estricto, React Router, Zustand, Motion (el nuevo nombre de Framer Motion), SVG propio, CSS Modules con variables CSS, Vitest + Testing Library, ESLint + Prettier. Node 22.14 en tu equipo cumple el mínimo de Vite 8 (20.19+ o 22.12+).

**Regla central:** el motor no sabe nada de ninguna lección concreta. Las lecciones son datos que el motor interpreta.

```text
src/
├── app/          main.tsx, router, layout, proveedores, páginas (Inicio, Acerca de, Lección, Resumen de fases)
├── engine/       lógica pura en TypeScript, sin React y probada con Vitest
│   ├── vfs/          sistema de archivos virtual: crear, leer, mover, borrar, diff entre instantáneas
│   ├── snapshots/    resuelve instantáneas (cada lección parte del final de la anterior)
│   ├── terminal/     parser + tabla de comandos con salida determinista y efectos sobre el vfs
│   ├── simulator/    máquina de estados dev / build / preview que emite eventos para las animaciones
│   ├── evaluator/    evalúa retos y verificaciones, gestiona intentos y pistas
│   ├── validators/   registro de validadores con nombre para retos edit-file (sin eval de código)
│   └── lessons/      registro y carga perezosa de lecciones por fase (import.meta.glob)
├── components/   piezas de interfaz reutilizables (lista en la sección 3)
├── lessons/      phase-01/lesson-01.ts … un archivo por lección, solo datos
├── content/      versiones.ts (marcadores que rellena el presentador), textos comunes
├── store/        Zustand: progress, settings, project, terminal
└── styles/       tokens.css (variables), reset, temas claro/oscuro
```

**Rutas** (HashRouter, para que funcione en GitHub Pages sin trucos de 404):

| Ruta | Pantalla |
|---|---|
| `#/` | Inicio: nombre del proyecto, autor, botón Empezar/Continuar |
| `#/leccion/:id` | Lección con los cuatro paneles |
| `#/fases` | Mapa del curso y resumen por fase (útil al presentador para elegir qué dar) |
| `#/progreso` | Progreso, logros, exportar métricas en JSON, reiniciar |
| `#/acerca` | Acerca de |
| `#/timeline` | Solo interfaz vacía hasta el Hito 7 |

**Estado (Zustand, 4 slices):**

- `progress`: lecciones completadas, marcadas "para repasar", logros por fase y `LearningMetrics` por lección. Se guarda en localStorage con `schemaVersion` y función de migración.
- `settings`: Sin bloqueos, modo presentador, texto grande, preferencia de movimiento. Se guarda.
- `project`: instantánea actual del proyecto virtual, instantánea de partida (para "Ver cambios") y marcas nuevo/modificado. No se guarda: se reconstruye desde los datos de la lección.
- `terminal`: historial de líneas y comandos. No se guarda.

**Layout:** barra superior (progreso, Sin bloqueos, modo presentador) + cuatro paneles en rejilla: Explicación | Proyecto (árbol + editor) | Terminal | Vista previa. Por debajo de unos 900 px pasan a pestañas. Pie fijo "Vite Explorer · Creado por Daniel Roselló".

**Carga:** cada fase es un fragmento aparte que se carga al entrar en ella (lazy loading por fase, como enseña la lección 23).

## 2. Esquema final de una lección

Mantengo el contrato del prompt y lo concreto donde era ambiguo (cambios marcados con ★):

```ts
interface Lesson {
  id: number;                        // 1 a 58
  phase: number;                     // 1 a 15
  title: string;
  track: 'core' | 'advanced';
  optional?: boolean;
  objective: string;
  steps: Step[];
  startState: SnapshotRef;           // ★ referencia, ver abajo
  endState: SnapshotRef;             // ★
  demo: Demo;                        // ★ tipo concreto
  challenge: Challenge;
  verification: Check[];             // ★ tipo concreto
  presenter: { keyIdea: string; liveDemo: string; commonMistake: string; minutes: number };
  unlocks: number | null;
}

type Step = { text: string; visual?: VisualId; highlight?: string };   // ★ visual es un id del catálogo de visuales

// ★ Instantáneas: para no copiar el proyecto entero 58 veces,
// cada una se define como "la anterior + cambios".
type FileEntry =
  | { kind: 'text'; content: string }
  | { kind: 'image'; format: 'png' | 'jpg' | 'webp' | 'avif' | 'svg'; bytes: number; alt?: string };
type ProjectSnapshot = Record<string, FileEntry>;          // ruta → archivo
type SnapshotRef =
  | { from: 'empty' }
  | { from: 'lesson-end'; lesson: number; patch?: SnapshotPatch }
  | { from: 'lesson-start'; lesson: number; patch?: SnapshotPatch };
type SnapshotPatch = { add?: ProjectSnapshot; remove?: string[]; move?: [string, string][] };

// ★ Demo: qué se observa en la lección
type Demo =
  | { type: 'compare'; left: ComparePane; right: ComparePane; control: 'toggle' | 'slider'; highlight?: DiffKind[] }
  | { type: 'simulator'; mode: 'dev' | 'build' | 'preview'; script: SimEvent[] }
  | { type: 'terminal'; commands: string[] }
  | { type: 'visual'; visual: VisualId };

// ★ Todos los retos llevan 3 pistas progresivas y una solución razonada
type ChallengeBase = { prompt: string; hints: [string, string, string]; solution: { explanation: string; actions: Action[] } };
type Challenge = ChallengeBase & (
  | { type: 'terminal'; expected: string[] }
  | { type: 'edit-file'; file: string; validator: ValidatorId }       // ★ id del registro, nunca código en texto
  | { type: 'arrange'; items: string[]; correctOrder: string[] }
  | { type: 'predict'; question: string; options: string[]; answer: number }
  | { type: 'config'; file: string; requiredKeys: string[] }
);

// ★ Verificación de comprensión: debe poder fallar
type Check = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;                // se muestra tras responder
  hints: [string, string, string];
};
```

**Regla de cada lección (y su test):** aplicar `solution.actions` sobre `startState` da exactamente `endState`.

## 3. Componentes (una línea cada uno)

**Estructura y navegación**
- `AppLayout`: barra superior, zona de paneles y pie con la autoría.
- `ProgressBar`: porcentaje del curso, misiones completadas y logro de la fase actual.
- `PanelGrid`: rejilla de cuatro paneles que en móvil se convierte en pestañas.
- `Panel`: contenedor con título, etiqueta opcional "Simulado" y botón de ampliar.
- `LessonNav`: anterior / siguiente respetando bloqueos (o no, con Sin bloqueos).
- `NoLocksToggle`: interruptor Sin bloqueos.
- `PresenterToggle`: activa el modo presentador.
- `PresenterNotes`: idea clave, demo en vivo, error típico y minutos.
- `PresenterHotkeys`: atajos de teclado (siguiente paso, lanzar demo, pantalla completa).
- `PhaseSummary`: resumen y minutos por fase para planificar una sesión.
- `AchievementBadge`: logro de una fase.
- `MetricsExport`: exporta las métricas en JSON y reinicia el progreso.

**Lección**
- `LessonView`: orquesta una lección: pasos, demo, reto, verificación y desbloqueo.
- `StepList`: pasos cortos, uno a uno, con su visual.
- `VisualRenderer`: dibuja la visual (SVG + Motion) a partir de su id.
- `ChallengeRunner`: elige el componente de reto según `type`.
- `ArrangeChallenge`, `PredictChallenge`, `ConfigChallenge`: retos que no usan terminal ni editor.
- `HintBox`: pistas progresivas y solución razonada tras 3 intentos.
- `VerificationQuiz`: preguntas finales con explicación.
- `ChangesView`: botón "Ver cambios" con el diff entre inicio y final.

**Motor visual**
- `FileTree`: árbol navegable con marcas de nuevo/modificado y explicación contextual.
- `FileEditor`: editor de texto ligero para los retos edit-file.
- `Terminal`: terminal simulada con historial, autocompletado básico y etiqueta "Simulado".
- `PreviewFrame`: iframe con sandbox que pinta el HTML y CSS del proyecto virtual.
- `SimulatorView`: animación de dev / build / preview conectada al árbol.
- `CompareView`: comparador genérico de dos paneles con control sincronizado y resaltado de diferencias.
- `VersionBadge`: "verificado con Vite X" a partir de `content/versiones.ts`.

## 4. Decisiones abiertas que necesito de ti

Ninguna me bloquea el Hito 1. Si no me dices nada, sigo con lo recomendado.

1. **Versión de Vite del curso.** La última estable es la 8.4.1 (npm, hoy). Recomiendo enseñar Vite 8 y construir la app con Vite 8. Los datos exactos (Node mínimo, empaquetador, minificador) los dejo como marcadores en `versiones.ts`, como pide el prompt, para que los verifiques tú.
2. **Nombre del repositorio en GitHub.** Determina la `base` de GitHub Pages (por ejemplo `/ViteExplorer/`). No lo necesito hasta el Hito 7, pero conviene decidirlo pronto.
3. **Editor de código.** Recomiendo un editor propio ligero (textarea con números de línea) en lugar de una librería como CodeMirror: los retos solo piden cambios pequeños y así la app pesa menos.
4. **Aspecto visual.** Recomiendo tema claro y oscuro según el sistema, con un color de acento propio (no copiar la marca de Vite). Si tienes colores o tipografía preferidos, dímelos.
5. **Autoría.** PROMPT.md fija "Creado por Daniel Roselló". Lo mantengo tal cual salvo que me digas otra cosa.

Lo que ya he decidido yo está en `DECISIONES.md`.
