# Estado del proyecto

Última actualización: 5 dic 2026 (Hito 1)

## Hitos

| Hito | Contenido | Estado |
|---|---|---|
| 0 | Plan: arquitectura, esquema de lección, componentes | ✅ Aprobado (`HITO-0-PLAN.md`) |
| 1 | Esqueleto: layout, rutas, estado, progreso, Sin bloqueos, presentador básico | ✅ Entregado, pendiente de aprobación |
| 2 | Motor: vfs, terminal (fases 1 a 3), árbol, vista previa, evaluador, CompareView | ⏳ Pendiente |
| 3 | Lecciones 1 a 8 | ⏳ Pendiente |
| 4 | Fases 4 a 8 (lecciones 9 a 27) | ⏳ Pendiente |
| 5 | Fases 12 y 15 | ⏳ Pendiente |
| 6 | Fases 9 a 11, 13 y 14 | ⏳ Pendiente |
| 7 | Pulido: timeline, accesibilidad, rendimiento, pruebas, GitHub Pages | ⏳ Pendiente |

## Qué está hecho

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

- Aprobar el Hito 1.
- Hito 2: sistema de archivos virtual, terminal, árbol, vista previa, evaluador de retos y CompareView.
- Todas las lecciones muestran por ahora la lección ficticia de prueba.

## Cómo arrancar

```powershell
npm install
npm run dev
```

Abre http://localhost:5173. Comprobaciones: `npm run lint`, `npm test`, `npm run build`.

## Para retomar en una conversación nueva

Lee `PROMPT.md`, `DECISIONES.md` y `ESTADO.md`. Continúa con el siguiente hito pendiente según `ESTADO.md`.
