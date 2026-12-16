import { Navigate, Outlet, useLocation } from 'react-router';
import Estado from '../comunes/Estado.jsx';
import useSolicitud from '../../hooks/useSolicitud.js';
import useUsuario from '../../hooks/useUsuario.js';

// Rutas que necesitan sesión: sin ella se va a /acceder y, al entrar, se vuelve aquí
export default function RutaPrivada() {
  const { usuario, cargando } = useUsuario();
  const { sincronizando, errorSincronizar, sincronizar } = useSolicitud();
  const { pathname } = useLocation();

  if (cargando) return <Estado tipo="cargando" titulo="Comprobando tu sesión…" filas={1} />;
  if (!usuario) return <Navigate to="/acceder" replace state={{ desde: pathname }} />;
  if (sincronizando) return <Estado tipo="cargando" titulo="Buscando tu solicitud…" filas={1} />;
  // «Mi cuenta» se puede usar aunque falle la búsqueda (por ejemplo, para salir)
  if (errorSincronizar && pathname !== '/cuenta') {
    return <Estado tipo="error" titulo="No se pudo cargar tu solicitud." onAccion={sincronizar} />;
  }
  return <Outlet />;
}
