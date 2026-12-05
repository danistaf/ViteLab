# Prompt maestro: Vite Explorer (versión mejorada)

## 1. Misión y reglas de trabajo

Actúa como arquitecto de software, diseñador UX educativo y desarrollador frontend senior, con experiencia en Vite, React y TypeScript. Construye **Vite Explorer**: una aplicación web interactiva, en español, que enseña Vite mediante exploración visual, simulaciones y retos, siguiendo el curso de 58 lecciones definido más abajo.

No es un curso de vídeos ni documentación estática. El alumno aprende construyendo un único proyecto real que crece lección a lección.

Reglas de trabajo:

- No generes todo de una vez. Sigue los hitos de la sección 10 y entrega cada uno funcionando antes de empezar el siguiente.
- Al empezar un hito, resume en pocas líneas qué vas a construir. Al terminarlo, di qué funciona y qué falta.
- Si algo es ambiguo, elige la opción más simple, anótala en un archivo `DECISIONES.md` y continúa. Pregunta solo si algo te bloquea.
- No inventes el comportamiento de Vite. Respeta la sección 9 (veracidad técnica).

**Regla de alcance (obligatoria):**

- Está prohibido implementar lecciones, funciones o pantallas de hitos posteriores al actual.
- Si una función futura es imprescindible, crea solo su interfaz y su contrato mínimo (tipos y componente vacío), sin lógica.
- Al terminar un hito, detente y espera mi aprobación. No empieces el siguiente por iniciativa propia.
- Si un hito no cabe en una respuesta, entrega la parte más pequeña que funcione y di qué falta.
- Ante varias opciones de diseño, elige la que mejor cumpla la definición de éxito (sección 11).

## 2. Usuarios y principios pedagógicos

Hay dos usuarios:

- **Alumno:** principiante que aprende haciendo.
- **Presentador:** la persona que va a explicar el curso en directo y necesita hacerlo con seguridad. Tiene su propio modo (sección 6).

Cualquier usuario puede activar el interruptor **Sin bloqueos**: desbloquea todas las lecciones para saltar, probar y curiosear sin seguir el itinerario. El modo presentador lo incluye y añade sus propias herramientas.

Cada lección sigue siempre el mismo ciclo: explicar el concepto, mostrarlo, dejar experimentar, proponer un reto, comprobar que se ha entendido y desbloquear la siguiente.

Principios:

- **Regla de oro:** no expliques lo que puede mostrarse; no muestres lo que puede experimentarse.
- **Teoría mínima:** nunca más de unas 60 palabras seguidas de texto sin una interacción o una visual.
- **Dominio antes de avanzar:** el alumno no pasa a la siguiente lección sin superar la verificación. Tiene hasta 3 intentos con pistas progresivas; después se muestra la solución razonada y puede continuar con la lección marcada como "para repasar".
- **Gamificación ligera:** barra de progreso, porcentaje, misiones completadas y un logro por fase. Sin puntos, rachas ni rankings: el aprendizaje es la prioridad.

## 3. Stack y arquitectura

Usa exactamente este stack, sin sustituirlo:

- Vite, React y TypeScript en modo estricto
- React Router para la navegación entre lecciones
- Zustand para el estado (progreso, proyecto virtual, terminal)
- Framer Motion y SVG propio para las animaciones
- CSS Modules con variables CSS, sin frameworks de interfaz pesados
- Vitest y Testing Library para el motor, ESLint y Prettier para la calidad
- Progreso guardado en `localStorage` con un número de versión del esquema
- Despliegue en GitHub Pages con `base` configurada: la propia aplicación es un ejemplo del curso

Regla central: **el motor es genérico y las lecciones son datos**. Añadir o cambiar una lección no debe obligar a tocar el motor.

```text
src/
├── app/          rutas, layout y proveedores
├── engine/       sistema de archivos virtual, terminal, simulador, evaluador de retos
├── components/   paneles, árbol de archivos, terminal, vista previa, diagramas, retos
├── lessons/      un archivo por lección, solo datos
├── content/      versiones.ts con los datos técnicos sensibles a la versión
├── store/        estado global
└── styles/
```

## 4. Modelo de datos de una lección

Cada una de las 58 lecciones es un módulo independiente que cumple este contrato. Ajusta los tipos si hace falta, pero mantén la idea: todo lo que cambia entre lecciones vive en datos.

```ts
interface Lesson {
  id: number;                      // 1 a 58
  phase: number;                   // 1 a 15
  title: string;
  track: 'core' | 'advanced';
  optional?: boolean;
  objective: string;               // qué aprender
  steps: Step[];                   // explicación en pasos cortos e interactivos
  startState: ProjectSnapshot;     // proyecto al empezar
  endState: ProjectSnapshot;       // proyecto al terminar
  demo: Demo;                      // qué observar
  challenge: Challenge;            // qué hacer
  verification: Check[];           // cómo se comprueba la comprensión
  presenter: {
    keyIdea: string;
    liveDemo: string;
    commonMistake: string;
    minutes: number;
  };
  unlocks: number | null;          // lección que se desbloquea
}

type Step = { text: string; visual?: string; highlight?: string };

type Challenge =
  | { type: 'terminal'; expected: string[] }
  | { type: 'edit-file'; file: string; validator: string }
  | { type: 'arrange'; items: string[]; correctOrder: string[] }
  | { type: 'predict'; question: string; options: string[]; answer: number }
  | { type: 'config'; file: string; requiredKeys: string[] };
```

Además, el estado guarda en local, por lección, unas métricas sencillas de aprendizaje:

```ts
interface LearningMetrics {
  attempts: number;
  hintsUsed: number;
  completedAt?: string;   // fecha ISO, no Date, para poder guardarla en localStorage
}
```

Incluye un botón para exportarlas en JSON. No hay servidor ni envío de datos.

Cada lección tiene los cinco elementos de una misión: **objetivo**, **demostración**, **reto**, **verificación** y **recompensa** (desbloqueo de la siguiente).

## 5. Motor interactivo

**Layout.** Barra superior de progreso del curso y cuatro paneles: explicación interactiva, proyecto (archivos y editor), terminal simulada y vista previa del navegador. En pantallas pequeñas los paneles pasan a pestañas.

**Terminal simulada.** No ejecuta comandos reales. Define una tabla de comandos admitidos con salida determinista:

- `npm create vite@latest`, `npm install`, `npm run dev`, `npm run build`, `npm run preview`
- `git init`, `git add`, `git commit`, `git branch`, `git push`
- `node -v`, `npm -v`, `git --version`

Un comando desconocido muestra un mensaje de ayuda, nunca un error técnico. Cada comando modifica el proyecto virtual y produce una representación visual (por ejemplo, `npm run build` anima el paso de `src/` a `dist/`).

**Árbol de archivos interactivo.** Representa `index.html`, `src/`, `public/`, `assets/` y `dist/`. El alumno abre carpetas, selecciona archivos y ve explicaciones contextuales. Se actualiza solo cuando un comando o una edición cambia la estructura, y marca los archivos nuevos y modificados.

**Simulador de Vite.** Un motor visual con tres modos que comparten estado con el árbol:

- Desarrollo: `src/` hacia el navegador, con módulos servidos bajo demanda y HMR
- Build: `src/`, Vite, `dist/`
- Preview: `dist/`, servidor local, navegador

**Retos y verificación.** Usa los tipos del modelo (terminal, editar archivo, ordenar, predecir, configurar). Da respuesta inmediata y hasta 3 pistas progresivas. Cada verificación debe poder fallar: evita preguntas cuya respuesta sea obvia.

**Progreso y logros.** Barra, porcentaje, misiones completadas y un logro por fase. El progreso se guarda y se puede exportar o reiniciar.

**Comparador reutilizable (`CompareView`).** Un único componente genérico para todas las comparaciones del curso: `dev` frente a `preview`, `public/` frente a `assets/`, PNG frente a AVIF, HMR frente a recarga completa, CSS original frente a Autoprefixer, antes y después del build.

- Recibe dos paneles con su etiqueta y su contenido, y un control sincronizado (interruptor o deslizador).
- Se alimenta solo con datos de la lección y no contiene lógica propia de ninguna lección.
- Puede resaltar las diferencias: tamaño, nombre de archivo, líneas añadidas o quitadas.
- Se construye en el hito 2 y se reutiliza siempre.

**Sandbox limitado.** Solo en las lecciones 16 (Browserslist), 28 (`vite.config.js`) y 30 (variables de entorno). El alumno cambia un conjunto cerrado de opciones (por ejemplo `base`, un alias o un valor de `.env`) y ve efectos simulados con reglas predefinidas, marcados como "Simulado". No es un editor libre y no ejecuta código real.

## 6. Proyecto vivo y modo presentador

Durante todo el curso existe un único proyecto. Empieza como un `index.html` y termina como una **landing multipágina (Inicio, Servicios y Contacto) desplegada en GitHub Pages**.

- El proyecto se define como una **instantánea por lección**: lista de archivos y contenido al empezar y al terminar.
- Un botón "Ver cambios" muestra la diferencia entre ambas instantáneas. Otro permite reiniciar la lección.
- Desde la lección 4 se usa la estructura definitiva: `index.html`, `public/`, `src/css/`, `src/js/` y `src/assets/images/`. Nada cambia de sitio después.
- La vista previa renderiza el HTML y CSS del proyecto virtual en un `iframe` con `sandbox`. Es una simulación: no ejecuta Vite real y debe indicarlo.

**Modo presentador.** Se activa con un interruptor y añade:

- Navegación libre: ignora los bloqueos y permite saltar a cualquier lección y a cualquier estado del proyecto.
- Notas de la lección: idea clave, demo en vivo, error típico y minutos estimados.
- Pantalla completa, texto grande y atajos de teclado para avanzar pasos y lanzar demos.
- Un resumen por fase para decidir qué explicar según el tiempo disponible.

**Timeline del proyecto.** Una vista que recorre las instantáneas del proyecto (por ejemplo las lecciones 1, 4, 14, 27 y 58) y muestra cómo evolucionan la web y su estructura de archivos desde el `index.html` inicial hasta la landing final. Es una vista de solo lectura sobre datos que ya existen y se construye en el hito 7.

## 7. Currículo completo: 58 lecciones

Itinerario núcleo: fases 1 a 8, 12 y 15. Itinerario avanzado: fases 9 a 11, 13 y 14. Cada lección indica su visual o demo principal.

**Fase 1. Introducción a Vite**

- 1. ¿Qué es Vite y por qué existe? Comparación animada: empaquetar todo antes de servir frente a servir módulos bajo demanda; HMR.
- 2. Requisitos y entorno. Terminal con `node -v`, `npm -v`, `git --version`.

**Fase 2. Primer proyecto y estructura definitiva**

- 3. Crear el proyecto. `npm create vite@latest` y el árbol que aparece.
- 4. Limpiar la plantilla y fijar la estructura. Reto: colocar cada archivo en su carpeta.
- 5. Imágenes y comprobación de rutas. Romper una ruta y leer el error.

**Fase 3. Dev, build y preview**

- 6. Servidor de desarrollo. `npm run dev`, DevTools y pestaña Network.
- 7. El proceso de build. `dist/` y archivos con hash.
- 8. Vista previa de producción. Comparar `dev` con `preview`.

**Fase 4. Git y GitHub esencial**

- 9. Repositorio local. `git init`, `.gitignore`, primer commit.
- 10. GitHub y flujo básico. Remoto, `push`, ramas `main` y `feature/*`.
- 11. Historial y convenciones. Clasificar mensajes de Conventional Commits.

**Fase 5. Publicar en GitHub Pages**

- 12. Despliegue manual. Build y publicación de `dist/`.
- 13. La opción `base` y las rutas. Simular el fallo sin `base` y corregirlo.
- 14. Despliegue automático con GitHub Actions. Ordenar los pasos del workflow.

**Fase 6. CSS con Vite**

- 15. PostCSS y Autoprefixer. CSS antes y después.
- 16. Browserslist. Cambiar los navegadores objetivo y ver el CSS resultante.
- 17. Sass (opcional).
- 18. Minificación de CSS. Tamaño antes y después.
- 19. CSS moderno y compatibilidad. `@supports` y fallbacks.

**Fase 7. JavaScript**

- 20. Módulos ES, `import.meta.env` e `import.meta.url`.
- 21. Minificación automática de JS.
- 22. Eliminación de código muerto. Tree shaking visual.
- 23. División de código y lazy loading. `import()` y fragmentos en la red.

**Fase 8. Imágenes**

- 24. Gestión de imágenes. Importada frente a `public/`; `new URL(..., import.meta.url)`.
- 25. Optimización automática. Peso antes y después.
- 26. WebP y AVIF. Comparador de peso y calidad.
- 27. Imágenes responsive. `srcset`: variar el ancho y ver qué imagen se elige.

**Fase 9. Configuración avanzada**

- 28. El archivo `vite.config.js`. Editor con efecto inmediato.
- 29. Alias de rutas.
- 30. Variables de entorno. `.env`, `.env.production` y prefijo `VITE_`.
- 31. Configuración por entorno.
- 32. Proxy del servidor y pruebas con Vitest.

**Fase 10. Plugins**

- 33. El sistema de plugins. Tubería de hooks.
- 34. Plugins imprescindibles.
- 35. Plugins útiles, incluido el visualizador de bundle.
- 36. Analizar el peso. Mapa interactivo del bundle con datos de ejemplo.

**Fase 11. Arquitectura y organización**

- 37. Arquitectura del proyecto.
- 38. Convenciones de nombres.
- 39. Responsabilidades, mantenimiento y escalabilidad.

**Fase 12. Componentes, includes y multipágina**

- 40. Limitaciones del HTML tradicional.
- 41. Includes con un plugin (Vite no los trae de serie).
- 42. Componentización básica y reutilización.
- 43. Single Page frente a Multi Page.
- 44. Rutas amigables (opcional).
- 45. Menús y navegación.

**Fase 13. Calidad y automatización**

- 46. ESLint.
- 47. Prettier.
- 48. Husky y hooks de Git.
- 49. lint-staged.
- 50. Comprobaciones en integración continua.

**Fase 14. Rendimiento**

- 51. Compresión Gzip y Brotli.
- 52. Caché y rendimiento.
- 53. Lighthouse.
- 54. Core Web Vitals.

**Fase 15. Proyecto final**

- 55. Construcción de la landing multipágina.
- 56. Build optimizada.
- 57. Publicación automática.
- 58. Checklist profesional.

## 8. Demos estrella

Dedica especial cuidado a estas demostraciones, porque son las que más enseñan:

- **HMR (lección 6):** el alumno cambia un color en el CSS y ve la actualización inmediata. Después se compara con una recarga completa, que pierde lo escrito en un formulario.
- **Archivos con hash (lección 7):** `style.css` se convierte en un nombre con hash en `dist/`. Al cambiar el contenido cambia el hash; al no cambiarlo, el navegador reutiliza la caché. Usa el formato real de Vite, `nombre-hash.ext` (por ejemplo `index-DiwrgTda.css`), y no `nombre.hash.ext`.
- **Tree shaking (lección 22):** con `import { A, B, C }` y solo `A` en uso, el código de `B` y `C` desaparece del resultado.
- **Flujo completo (lección 14):** `src/`, Vite, build, `dist/`, GitHub Pages, animado de principio a fin.
- **`base` en GitHub Pages (lección 13):** el mismo sitio con y sin `base`; sin ella, los recursos devuelven 404.
- **Mapa del bundle (lección 36):** gráfico interactivo donde se ve qué dependencia pesa más.

## 9. Calidad y veracidad técnica

Una plataforma educativa que enseña algo falso es peor que no tener ninguna. Por eso:

- **Datos sensibles a la versión.** Crea `content/versiones.ts` con la versión de Vite del curso, la versión mínima de Node, el empaquetador y el minificador que usa por defecto, y la fecha de verificación. No inventes estos valores: déjalos como marcadores que el presentador rellenará tras consultar la documentación oficial. La interfaz muestra "verificado con Vite X".
- **Salidas reales.** Si puedes ejecutar código, crea un proyecto Vite real y copia las salidas de `build`, la estructura de `dist/` y los nombres de archivo. Si no puedes, marca esas salidas como ilustrativas.
- **Honestidad sobre la simulación.** La terminal y la vista previa llevan una etiqueta visible de "Simulado".
- **Casos delicados.** Vite no trae includes de serie y exige un plugin. GitHub Pages ya comprime con Gzip y no sirve Brotli precomprimido. Las rutas amigables tienen límites en Pages.
- **Accesibilidad.** Todo se puede usar con teclado, con etiquetas ARIA y contraste suficiente. Respeta `prefers-reduced-motion`: las animaciones se pueden desactivar sin perder la explicación.
- **Rendimiento.** Carga cada lección bajo demanda (lazy loading por fase) y optimiza la aplicación con lo que enseña el curso.
- **Pruebas.** Prueba el motor (sistema de archivos virtual, terminal, evaluador). Para cada lección, un test comprueba que el reto se puede resolver desde `startState` y que la solución lleva a `endState`.
- **Idioma.** Interfaz y contenido en español; identificadores de código en inglés. Explica la documentación con tus palabras, sin copiarla.

## 10. Plan de entrega por hitos

Entrega en este orden. No pases al siguiente hito hasta que el anterior funcione.

1. **Hito 0, plan.** Confirma la arquitectura, el esquema de lección y la lista de componentes. Sin código.
2. **Hito 1, esqueleto.** Layout de paneles, rutas, estado, progreso y modo presentador básico.
3. **Hito 2, motor.** Sistema de archivos virtual, terminal con los comandos de las fases 1 a 3, árbol, vista previa, evaluador de retos y el componente CompareView.
4. **Hito 3, rebanada vertical.** Lecciones 1 a 8 completas, con visuales, retos y notas de presentador. Es la referencia de calidad para el resto.
5. **Hito 4.** Lecciones 9 a 27 (fases 4 a 8).
6. **Hito 5, núcleo completo.** Fases 12 y 15: includes, multipágina y proyecto final.
7. **Hito 6, avanzado.** Fases 9 a 11, 13 y 14.
8. **Hito 7, pulido.** Timeline del proyecto, accesibilidad, rendimiento, pruebas y despliegue en GitHub Pages.

Una lección está terminada solo si cumple todo esto:

- [ ] Tiene objetivo, al menos una visual animada, un reto resoluble y una verificación que puede fallar
- [ ] Tiene notas de presentador completas
- [ ] El proyecto avanza y el árbol de archivos se actualiza
- [ ] Su test pasa
- [ ] Funciona con teclado y en móvil

Objetivo final: que el alumno complete las 58 lecciones mientras desarrolla, optimiza y publica un proyecto real, y que el presentador pueda explicarlas con seguridad desde la misma aplicación.

## 11. Definición de éxito

Cuando tengas varias opciones de diseño, elige la que mejor cumpla esto. Una lección es excelente si:

- El alumno supera la verificación en un máximo de 2 intentos.
- El reto se puede resolver desde `startState` y la solución lleva exactamente a `endState`.
- Aporta un cambio observable en el proyecto: un archivo nuevo, una estructura distinta o un resultado visible en la vista previa.
- Se completa en unos 5 a 10 minutos de interacción.
- Cada concepto se muestra o se experimenta antes de explicarse con texto.
- Quien la presente puede resumirla en una frase gracias a su idea clave.

Una función que no mejora ninguno de estos puntos no se construye.


### 1.1 Autoría e identidad del proyecto

Este proyecto tiene una identidad propia y debe conservarla durante todo el desarrollo.

Nombre del proyecto:
Vite Explorer

Autor:
Daniel Roselló

La aplicación debe mostrar:

- Pantalla inicial con el nombre del proyecto y el autor.
- Página "Acerca de".
- Pie de página persistente con el texto:
  "Vite Explorer · Creado por Daniel Roselló".
- README.md generado con la misma información.
- package.json con:
  "author": "Daniel Roselló"

La autoría forma parte de los requisitos funcionales y no debe eliminarse ni reemplazarse por futuras modificaciones.
