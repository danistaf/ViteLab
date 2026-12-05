import { createHashRouter } from 'react-router'
import { AppLayout } from './AppLayout'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PhasesPage } from './pages/PhasesPage'
import { ProgressPage } from './pages/ProgressPage'
import { TimelinePage } from './pages/TimelinePage'

/** Rutas con hash (#/…): funcionan en GitHub Pages sin reescritura de URLs. Ver DECISIONES D5. */
export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'leccion/:id',
        // El motor (terminal, simulador, editor…) se descarga solo al abrir una lección
        lazy: async () => ({ Component: (await import('./pages/LessonPage')).LessonPage }),
      },
      { path: 'fases', element: <PhasesPage /> },
      { path: 'progreso', element: <ProgressPage /> },
      { path: 'acerca', element: <AboutPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createHashRouter(routes)
