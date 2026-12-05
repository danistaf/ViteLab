# Decisiones

Registro de lo que se eligió cuando algo era ambiguo. Las más recientes, abajo.

## Hito 0

| # | Decisión | Motivo |
|---|---|---|
| D1 | Carpeta del proyecto: `ViteExplorer/`, con repositorio git propio (rama `main`). | La carpeta personal del usuario ya es un repositorio; el proyecto necesita historial independiente. |
| D2 | Construcción hito a hito según `PROMPT.md` sección 10, con commit por hito aprobado. | Guía del proyecto. |
| D3 | La app se construye con Vite 8 (8.4.1 estable en npm el 5 dic 2026). | Última estable; Node 22.14 del equipo cumple el mínimo (20.19+ o 22.12+). |
| D4 | Animaciones con el paquete `motion` (import desde `motion/react`). | Es Framer Motion con su nombre actual; mismo autor y misma API. No es una sustitución del stack. |
| D5 | `HashRouter` en lugar de `BrowserRouter`. | GitHub Pages no reescribe rutas: con hash, recargar `#/leccion/7` funciona sin el truco del 404.html. |
| D6 | Instantáneas del proyecto definidas como "instantánea anterior + parche" (`SnapshotRef`). | Evita copiar el proyecto entero en 58 archivos y mantiene la coherencia entre lecciones. |
| D7 | Los validadores de retos `edit-file` son ids de un registro de funciones, no código en texto. | Nada de `eval`; el contrato del prompt usaba `validator: string`. |
| D8 | Las imágenes del proyecto virtual son metadatos (formato, bytes, alt), no binarios. | Basta para comparar pesos y formatos; la vista previa usa marcadores visuales. |
| D9 | Todo reto y verificación lleva exactamente 3 pistas y una explicación. | Principio "3 intentos con pistas progresivas" del prompt. |
| D10 | Se persisten en localStorage `progress` y `settings`; `project` y `terminal` se reconstruyen desde la lección. | Menos datos que migrar y una lección siempre se puede reiniciar. |
| D11 | Los paneles pasan a pestañas por debajo de 900 px de ancho. | Cuatro paneles no caben legibles en menos. |

## Hito 1

| # | Decisión | Motivo |
|---|---|---|
| D12 | TypeScript 6.0 en lugar del 7.0 que trae ahora la plantilla de create-vite. | typescript-eslint (ESLint es obligatorio en el stack) solo admite TypeScript < 6.1. |
| D13 | ESLint + Prettier en lugar de oxlint, que es el linter de la plantilla actual. | El stack del prompt exige ESLint y Prettier. |
| D14 | React Router 7.18 (no la 8). | React Router 8 exige Node 22.22+ y el equipo tiene Node 22.14. Se puede subir más adelante actualizando Node. |
| D15 | Orden de desbloqueo: lección siguiente en el orden numérico del curso; cuentan también las superadas "para repasar". | La opción más simple; el campo `unlocks` de cada lección lo podrá afinar desde el Hito 3. |
| D16 | Logro de fase: todas sus lecciones no opcionales superadas. | Las lecciones 17 (Sass) y 44 (rutas amigables) son opcionales en el currículo. |
| D17 | Sin bloqueos y modo presentador se guardan entre sesiones; el presentador implica Sin bloqueos. | PROMPT §2: "el modo presentador lo incluye". |
| D18 | Atajos del presentador: ←/→ pasos, RePág/AvPág lecciones, F pantalla completa. Se ignoran dentro de campos de texto y pestañas. | No chocan con la navegación por teclado de las pestañas ni con la escritura. |
| D19 | Hito 1 usa una lección ficticia (`src/lessons/demo/placeholder.ts`) para todas las rutas, con un botón "Marcar como superada (prueba)". | La guía pide una lección ficticia para probar layout y progreso. El botón desaparece cuando lleguen los retos reales. |
| D20 | Rutas: `#/`, `#/leccion/:id`, `#/fases`, `#/progreso`, `#/acerca`, `#/timeline` (vacía hasta el Hito 7). | Plan del Hito 0. |
