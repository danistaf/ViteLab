# Estado del proyecto

Última actualización: 5 dic 2026 (Hito 3, lección 1)

## Hitos

| Hito | Contenido | Estado |
|---|---|---|
| 0 | Plan: arquitectura, esquema de lección, componentes | ✅ Aprobado (`HITO-0-PLAN.md`) |
| 1 | Esqueleto: layout, rutas, estado, progreso, Sin bloqueos, presentador básico | ✅ Aprobado |
| 2 | Motor: vfs, terminal (fases 1 a 3), árbol, vista previa, evaluador, CompareView | ✅ Aprobado |
| 3 | Lecciones 1 a 8 | 🔶 Lección 1 entregada, pendiente de revisión; lecciones 2 a 8 pendientes |
| 4 | Fases 4 a 8 (lecciones 9 a 27) | ⏳ Pendiente |
| 5 | Fases 12 y 15 | ⏳ Pendiente |
| 6 | Fases 9 a 11, 13 y 14 | ⏳ Pendiente |
| 7 | Pulido: timeline, accesibilidad, rendimiento, pruebas, GitHub Pages | ⏳ Pendiente |

## Qué está hecho

**Hito 3 (en curso): lección 1**

- `src/lessons/phase-01/lesson-01.ts`: «¿Qué es Vite y por qué existe?» con 5 pasos, 3 visuales animadas e interactivas (carrera de arranque, deslizador de módulos, HMR frente a recarga completa), demo del simulador en modo dev, reto de ordenar, 3 preguntas de verificación y notas de presentador (8 min).
- Catálogo de visuales (`src/components/visuals`) y test común de lecciones ampliado. 70 tests; lint y build pasan.
- Las lecciones 2 a 58 siguen mostrando la lección de ejemplo del motor.


**Hito 2 (motor)**

- Sistema de archivos virtual inmutable (`src/engine/vfs`): leer, escribir, mover, borrar, carpetas vacías, parches, árbol y diferencias por archivo y por línea.
- Instantáneas por lección resueltas como "otra instantánea + parche" (`src/engine/snapshots`).
- Terminal simulada (`src/engine/terminal`) con salidas reales capturadas: `node -v`, `npm -v`, `git --version`, `npm create vite@latest`, `cd`, `ls`, `cat`, `npm install`, `npm run dev/build/preview`, `clear`, `help`. Comandos desconocidos muestran ayuda. Historial con ↑/↓ y autocompletado con Tab.
- Simulador (`src/engine/simulator`): grafo de módulos, peticiones bajo demanda en dev, decisión de HMR (CSS en caliente, JS/HTML recarga completa), build con estructura real de `dist/` y preview.
- Vista previa en iframe con sandbox, con HMR de CSS sin recarga y aviso de rutas rotas.
- Evaluador de retos (terminal, editar archivo, ordenar, predecir, configurar), validadores con nombre y gestión de 3 intentos con pistas y solución razonada.
- Componentes: FileTree (ARIA tree con teclado y marcas nuevo/modificado), FileEditor, Terminal, PreviewFrame, SimulatorView (SVG + Motion, respeta reduced motion), CompareView genérico (interruptor o deslizador; tamaño, nombre y líneas), ChallengeRunner, HintBox, VerificationQuiz, ChangesView ("Ver cambios") y reinicio de lección.
- Ciclo completo de lección: pasos → demostración → reto → verificación → recompensa y desbloqueo, con métricas de intentos y pistas.
- Lección de ejemplo del motor y test común de lecciones (la solución lleva de startState a endState y el reto puede fallar).
- 61 tests. Lint, tests y build pasan.


**Hito 1 (esqueleto)**

- Proyecto Vite 8 + React 19 + TypeScript estricto, ESLint, Prettier y Vitest configurados.
- Rutas con hash: Inicio (nombre y autor), Lección, Fases, Progreso, Acerca de y Timeline (vacía).
- Layout de cuatro paneles (Explicación, Proyecto, Terminal, Vista previa); por debajo de 900 px pasan a pestañas accesibles con teclado. Terminal y vista previa llevan la etiqueta "Simulado".
- Pie persistente "Vite Explorer · Creado por Daniel Roselló".
- Estado con Zustand: progreso (lecciones superadas, "para repasar", métricas de intentos y pistas) guardado en localStorage con versión de esquema, y ajustes.
- Barra de progreso con porcentaje, misiones y logros de fase. Página de progreso con exportación JSON y reinicio.
- Interruptor Sin bloqueos y bloqueo secuencial de lecciones.
- Modo presentador básico: notas de la lección, navegación libre, texto grande, pantalla completa, atajos de teclado y minutos por fase en la página de Fases.
- Índice del curso con las 58 lecciones y 15 fases (`src/content/curriculum.ts`), tipos del contrato de lección (`src/engine/types.ts`) y `src/content/versiones.ts` con marcadores.
- 18 tests (desbloqueo, progreso, layout, pestañas, presentador). Lint, tests y build pasan.

## Qué falta

- Revisar y aprobar la lección 1 (referencia de calidad).
- Lecciones 2 a 8 con el mismo nivel y la misma estructura.
- Comandos de git (fase 4) y sandbox limitado (lecciones 16, 28 y 30) llegan con sus lecciones.
- Catálogo de visuales animadas de los pasos (`Step.visual`): llega con las lecciones.

## Cómo arrancar

```powershell
npm install
npm run dev
```

Abre http://localhost:5173. Comprobaciones: `npm run lint`, `npm test`, `npm run build`.

## Para retomar en una conversación nueva

Lee `PROMPT.md`, `DECISIONES.md` y `ESTADO.md`. Continúa con el siguiente hito pendiente según `ESTADO.md`.
