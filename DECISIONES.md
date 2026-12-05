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
