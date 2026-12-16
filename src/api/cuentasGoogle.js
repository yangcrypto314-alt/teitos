// Cuentas reales: Supabase Auth con Google. La web nunca ve la contraseña de Google.
import { supabase } from './supabase.js';

const CLAVE_DESTINO = 'teitos-destino';

function aUsuario(sesion) {
  if (!sesion) return null;
  const { id, email, user_metadata: datos } = sesion.user;
  return { id, email, nombre: datos.nombre || datos.full_name || datos.name || email };
}

// Avisa al empezar (con la sesión guardada o null) y cada vez que se entra o se sale
export function escucharSesion(alCambiar) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => alCambiar(aUsuario(sesion)));
  return () => data.subscription.unsubscribe();
}

export async function entrarConGoogle(destino) {
  // Se sale de la web para ir a Google: se apunta a qué página hay que volver
  try {
    sessionStorage.setItem(CLAVE_DESTINO, destino);
  } catch {
    // Sin almacenamiento se vuelve a «Mi cuenta»
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}acceder` },
  });
  if (error) throw error;
}

export function leerDestino() {
  try {
    return sessionStorage.getItem(CLAVE_DESTINO);
  } catch {
    return null;
  }
}

export async function cerrarSesion() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export async function cambiarNombre(nombre) {
  const { error } = await supabase.auth.updateUser({ data: { nombre: nombre.trim() } });
  if (error) throw error;
}

export async function eliminarCuenta() {
  const { error } = await supabase.rpc('eliminar_mi_cuenta');
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'local' });
}
