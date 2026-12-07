/**
 * Explicaciones contextuales del árbol de archivos.
 * Se elige la primera regla cuyo patrón coincide con la ruta.
 */
export interface FileExplanation {
  test: RegExp
  text: string
}

export const FILE_EXPLANATIONS: FileExplanation[] = [
  {
    test: /^index\.html$/,
    text: 'Punto de entrada. Vite empieza por aquí y sigue los <script type="module"> y los enlaces que encuentra.',
  },
  {
    test: /^package\.json$/,
    text: 'Ficha del proyecto: nombre, scripts (dev, build, preview) y dependencias.',
  },
  {
    test: /^package-lock\.json$/,
    text: 'Lo genera npm install: fija la versión exacta de cada paquete para que todos instalen lo mismo.',
  },
  {
    test: /^\.gitignore$/,
    text: 'Lista de lo que Git no debe guardar, como node_modules/ y dist/.',
  },
  {
    test: /^vite\.config\.(js|ts|mjs)$/,
    text: 'Configuración de Vite: base, alias, plugins, servidor…',
  },
  {
    test: /^\.env/,
    text: 'Variables de entorno. Solo las que empiezan por VITE_ llegan al código del navegador.',
  },
  {
    test: /^node_modules(\/|$)/,
    text: 'Dependencias descargadas por npm install. No se edita ni se sube a Git: se regenera.',
  },
  {
    test: /^dist$/,
    text: 'Resultado de npm run build: lo que se publica. Se genera de nuevo en cada build; no se edita a mano.',
  },
  {
    test: /^dist\/assets(\/|$)/,
    text: 'Archivos procesados por el build. El trozo tras el guion es un hash del contenido: si el contenido cambia, cambia el nombre.',
  },
  { test: /^dist\//, text: 'Archivo generado por el build.' },
  {
    test: /^public$/,
    text: 'Archivos que se copian tal cual a dist/, sin procesar ni renombrar. Se enlazan con ruta absoluta (/favicon.svg).',
  },
  { test: /^public\//, text: 'Se copia sin cambios a la raíz de dist/. Vite no le pone hash.' },
  {
    test: /^src$/,
    text: 'Código fuente: lo que Vite procesa (CSS, JavaScript, imágenes importadas).',
  },
  {
    test: /^src\/(assets|.*images)(\/|$)/,
    text: 'Recursos importados desde el código: Vite los optimiza y les añade hash al hacer build.',
  },
  {
    test: /^eslint\.config\.(js|mjs)$/,
    text: 'Configuración de ESLint: qué archivos revisa, con qué reglas y en qué entorno se ejecuta el código.',
  },
  {
    test: /^\.prettierrc(\.json)?$/,
    text: 'Estilo de Prettier del proyecto (comillas, punto y coma, ancho de línea). Es JSON.',
  },
  {
    test: /^\.prettierignore$/,
    text: 'Archivos que Prettier no debe tocar, con el formato de .gitignore.',
  },
  {
    test: /^\.husky\/_(\/|$)/,
    text: 'La crea Husky para Git (core.hooksPath). No se edita ni se sube: su .gitignore la deja fuera.',
  },
  {
    test: /^\.husky\/pre-commit$/,
    text: 'Hook pre-commit: las órdenes que Git ejecuta antes de cada commit. Si una falla, no hay commit.',
  },
  {
    test: /^\.husky$/,
    text: 'Hooks de Git compartidos con el equipo (Husky). Cada archivo lleva el nombre de un hook.',
  },
  {
    test: /^\.github\/workflows\/.+\.ya?ml$/,
    text: 'Workflow de GitHub Actions: los pasos que se ejecutan en GitHub en cada push, en orden.',
  },
  {
    test: /\.css$/,
    text: 'Hoja de estilos. En desarrollo, sus cambios se aplican al instante sin recargar (HMR).',
  },
  {
    test: /\.js$/,
    text: 'Módulo JavaScript. Vite lo sirve bajo demanda en desarrollo y lo agrupa al hacer build.',
  },
  {
    test: /\.(png|jpe?g|webp|avif|svg|gif)$/,
    text: 'Imagen. Si pesa menos de 4 KiB y se importa desde el código, el build la incrusta en el archivo que la usa.',
  },
]

export function explainPath(path: string): string | undefined {
  return FILE_EXPLANATIONS.find((e) => e.test.test(path))?.text
}
