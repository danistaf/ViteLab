import { VERSIONS } from '../../content/versiones'
import { APP_NAME, AUTHOR } from '../AppLayout'
import styles from './Page.module.css'

export function AboutPage() {
  return (
    <div className={styles.page}>
      <h1>Acerca de {APP_NAME}</h1>
      <div className={styles.card}>
        <p>
          <strong>{APP_NAME}</strong> es una plataforma educativa interactiva para aprender Vite
          desde cero hasta un nivel avanzado mediante simulaciones, retos y experimentación guiada.
        </p>
        <p>
          El curso tiene 58 lecciones en 15 fases. El alumno construye un único proyecto de HTML,
          CSS y JavaScript que empieza como un <code>index.html</code> y termina como una landing
          multipágina publicada en GitHub Pages.
        </p>
        <p>
          <strong>Autor:</strong> {AUTHOR}
        </p>
        <p>
          <strong>Versión de Vite del curso:</strong>{' '}
          {VERSIONS.vite ? `verificado con Vite ${VERSIONS.vite}` : 'pendiente de verificar'}
        </p>
      </div>
      <div className={styles.card}>
        <h2>Simulaciones honestas</h2>
        <p>
          La terminal y la vista previa son simulaciones con fines didácticos: no ejecutan Vite
          real. Por eso llevan siempre la etiqueta <em>Simulado</em>.
        </p>
        <p>
          Tu progreso se guarda solo en este navegador. No hay servidor ni se envía ningún dato.
        </p>
      </div>
    </div>
  )
}
