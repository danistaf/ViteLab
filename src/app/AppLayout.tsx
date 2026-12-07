import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { ProgressBar } from '../components/ProgressBar'
import { Switch } from '../components/Switch'
import { useSettingsStore } from '../store/settings'
import styles from './AppLayout.module.css'

export const AUTHOR = 'Daniel Roselló'
export const APP_NAME = 'ViteLab'
export const APP_SLOGAN = 'Aprende. Programa. Construye.'

export function AppLayout() {
  const { noLocks, presenter, largeText, setNoLocks, setPresenter, setLargeText } =
    useSettingsStore()

  // Texto grande solo tiene sentido en modo presentador
  useEffect(() => {
    document.documentElement.dataset.largeText = String(presenter && largeText)
  }, [presenter, largeText])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.()
  }

  return (
    <div className={styles.app} data-presenter={presenter}>
      {/* Con rutas de hash, #contenido sería otra ruta: se mueve el foco sin navegar */}
      <a
        href="#contenido"
        className={styles.skip}
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('contenido')?.focus()
        }}
      >
        Saltar al contenido
      </a>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand} aria-label={`${APP_NAME}, inicio`}>
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={28} height={28} />
          <span>{APP_NAME}</span>
        </Link>
        <ProgressBar />
        <nav className={styles.nav} aria-label="Principal">
          <NavLink to="/fases">Fases</NavLink>
          <NavLink to="/progreso">Progreso</NavLink>
          <NavLink to="/timeline">Timeline</NavLink>
          <NavLink to="/acerca">Acerca de</NavLink>
        </nav>
        <div className={styles.controls}>
          <Switch
            label="Sin bloqueos"
            description="Desbloquea todas las lecciones para explorar libremente"
            checked={noLocks || presenter}
            disabled={presenter}
            onChange={setNoLocks}
          />
          <Switch
            label="Presentador"
            description="Notas de la lección, navegación libre, texto grande y atajos de teclado"
            checked={presenter}
            onChange={setPresenter}
          />
          {presenter && (
            <>
              <Switch label="Texto grande" checked={largeText} onChange={setLargeText} />
              <button
                type="button"
                className="btn"
                onClick={toggleFullscreen}
                title="Pantalla completa (F)"
              >
                ⛶<span className="visually-hidden">Pantalla completa</span>
              </button>
            </>
          )}
        </div>
      </header>
      <main id="contenido" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        {APP_NAME} · Creado por {AUTHOR}
      </footer>
    </div>
  )
}
