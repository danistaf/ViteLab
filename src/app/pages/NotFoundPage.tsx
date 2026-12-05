import { Link } from 'react-router'
import styles from './Page.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <h1>Página no encontrada</h1>
      <p>
        Esta dirección no existe. <Link to="/">Volver al inicio</Link>
      </p>
    </div>
  )
}
