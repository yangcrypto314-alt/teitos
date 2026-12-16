import { Navigate, Outlet, useLocation } from 'react-router';
import useUsuario from '../../hooks/useUsuario.js';

// Rutas que necesitan sesión: sin ella se va a /acceder y, al entrar, se vuelve aquí
export default function RutaPrivada() {
  const { usuario } = useUsuario();
  const { pathname } = useLocation();

  if (!usuario) return <Navigate to="/acceder" replace state={{ desde: pathname }} />;
  return <Outlet />;
}
