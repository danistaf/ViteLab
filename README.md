# ViteLab

**ViteLab · Aprende. Programa. Construye. · Creado por Daniel Roselló**

Plataforma educativa interactiva para aprender Vite desde cero hasta un nivel avanzado mediante simulaciones, retos y experimentación guiada. El curso tiene 58 lecciones en 15 fases y el alumno construye un único proyecto de HTML, CSS y JavaScript que termina publicado en GitHub Pages.

- **Autor:** Daniel Roselló
- **Stack:** Vite, React, TypeScript (estricto), React Router, Zustand, Motion, CSS Modules, Vitest, ESLint y Prettier

## Requisitos

Node.js 20.19+ o 22.12+ (lo que exige Vite 8).

## Puesta en marcha

```powershell
npm install
npm run dev
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprueba tipos y genera `dist/` |
| `npm run preview` | Sirve `dist/` en local, en http://localhost:4173/ViteLab/ |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Tests con Vitest |

## Publicar en GitHub Pages

El build usa la base `/ViteLab/`, así que el repositorio de GitHub debe llamarse **ViteLab**. El workflow `.github/workflows/deploy.yml` publica la web con cada push a `main`, después de pasar lint, tests y build.

1. Crea en GitHub un repositorio vacío llamado `ViteLab` (sin README ni .gitignore).
2. En el repositorio, ve a **Settings → Pages** y en **Source** elige **GitHub Actions**.
3. En esta carpeta, conecta el repositorio y sube la rama `main` (cambia `TU-USUARIO` por tu usuario de GitHub):

```powershell
git remote add origin https://github.com/TU-USUARIO/ViteLab.git
```

```powershell
git push -u origin main
```

4. En la pestaña **Actions** verás el workflow «Publicar en GitHub Pages». Cuando termine, la web estará en `https://TU-USUARIO.github.io/ViteLab/`.

Las rutas usan `#` (por ejemplo `#/leccion/3`), así que GitHub Pages no necesita ninguna redirección.

## Documentación del proyecto

- `PROMPT.md`: especificación completa.
- `HITO-0-PLAN.md`: arquitectura, esquema de lección y componentes.
- `DECISIONES.md`: decisiones tomadas cuando algo era ambiguo.
- `ESTADO.md`: qué está hecho, qué falta y cómo arrancar.
