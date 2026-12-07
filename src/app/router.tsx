import { createHashRouter, type LoaderFunctionArgs } from 'react-router'
import { getOutline } from '../content/curriculum'
import { loadLesson } from '../lessons/registry'
import { AppLayout } from './AppLayout'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PhasesPage } from './pages/PhasesPage'
import { ProgressPage } from './pages/ProgressPage'

/** Rutas con hash (#/…): funcionan en GitHub Pages sin reescritura de URLs. Ver DECISIONES D5. */
/** Si la descarga falla, la página de la lección lo dice y permite reintentar. */
async function lessonLoader({ params }: LoaderFunctionArgs) {
  const id = Number(params.id)
  if (!getOutline(id)) return null
  try {
    await loadLesson(id)
  } catch {
    // LessonPage muestra el error al no encontrar la lección cargada
  }
  return null
}

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'leccion/:id',
        // Descarga la fase de la lección (y las que necesitan sus instantáneas) antes de mostrarla
        loader: lessonLoader,
        // Al abrir la app directamente en una lección, mientras se descarga su fase
        hydrateFallbackElement: (
          <p role="status" style={{ padding: 'var(--space-6)' }}>
            Cargando la lección…
          </p>
        ),
        // El motor (terminal, simulador, editor…) se descarga solo al abrir una lección
        lazy: async () => ({ Component: (await import('./pages/LessonPage')).LessonPage }),
      },
      { path: 'fases', element: <PhasesPage /> },
      { path: 'progreso', element: <ProgressPage /> },
      { path: 'acerca', element: <AboutPage /> },
      {
        path: 'timeline',
        // Usa el motor de la vista previa: se descarga solo al abrirla
        lazy: async () => ({ Component: (await import('./pages/TimelinePage')).TimelinePage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createHashRouter(routes)
