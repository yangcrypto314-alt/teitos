import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { leerDestino } from '../api/cuentasGoogle.js';
import Estado from '../componentes/comunes/Estado.jsx';
import MensajeError from '../componentes/comunes/MensajeError.jsx';
import useUsuario from '../hooks/useUsuario.js';
import styles from './Acceso.module.css';

function LogoGoogle() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

// Google vuelve aquí. Si la persona canceló o algo falló, la dirección trae «error»
function hayErrorEnLaVuelta() {
  const { search, hash } = window.location;
  return new URLSearchParams(search).has('error') || new URLSearchParams(hash.slice(1)).has('error');
}

export default function AccesoGoogle() {
  const { usuario, cargando, entrarConGoogle } = useUsuario();
  const { state } = useLocation();
  // Si se vuelve de Google con un error, se conserva la página a la que se quería ir
  const destino = state?.desde ?? (hayErrorEnLaVuelta() ? leerDestino() : null) ?? '/cuenta';
  const [saliendo, setSaliendo] = useState(false);
  const [error, setError] = useState(() =>
    hayErrorEnLaVuelta() ? 'No se ha completado el acceso con Google. Inténtalo de nuevo.' : null
  );

  if (cargando) return <Estado tipo="cargando" titulo="Comprobando tu sesión…" filas={1} />;
  if (usuario) return <Navigate to={state?.desde ?? leerDestino() ?? '/cuenta'} replace />;

  async function entrar() {
    setSaliendo(true);
    setError(null);
    try {
      await entrarConGoogle(destino);
    } catch {
      setError('No se ha podido abrir Google. Comprueba tu conexión e inténtalo de nuevo.');
      setSaliendo(false);
    }
  }

  return (
    <section className={styles.pagina}>
      <h1 className={styles.titulo}>Inicia sesión</h1>
      <p className={styles.entrada}>
        {destino === '/solicitud'
          ? 'Necesitas una cuenta para hacer la solicitud. Las viviendas que has elegido se conservan.'
          : 'Con tu cuenta puedes enviar, consultar y modificar tu solicitud desde cualquier dispositivo.'}
      </p>
      <div className={`${styles.panel} ${styles.formulario}`}>
        <button type="button" className={styles.google} onClick={entrar} disabled={saliendo}>
          <LogoGoogle />
          {saliendo ? 'Abriendo Google…' : 'Continuar con Google'}
        </button>
        {error && <MensajeError>{error}</MensajeError>}
        <p className={styles.nota}>
          Si es tu primera vez, la cuenta se crea sola. Solo recibimos tu nombre, tu correo y tu
          foto de perfil; nunca tu contraseña.
        </p>
      </div>
      <p className={styles.aviso}>
        Ejercicio de clase sin validez oficial: no escribas un DNI ni datos reales en la solicitud.
      </p>
    </section>
  );
}
