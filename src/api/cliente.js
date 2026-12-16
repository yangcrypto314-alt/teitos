import { pedirSinServidor } from './sinServidor.js';
import { pedirSupabase } from './conSupabase.js';
import { supabase } from './supabase.js';

// La URL del servidor se escribe SOLO aquí.
export const API_URL = 'http://localhost:3001';

// Todas las peticiones de la aplicación pasan por esta función.
// Con Supabase configurado van a su base de datos. Si no: en local (npm start) a json-server
// y en la web publicada se resuelven en el navegador (ver sinServidor.js).
export async function pedir(ruta, opciones) {
  if (supabase) {
    return pedirSupabase(ruta, opciones);
  }
  if (!import.meta.env.DEV) {
    return pedirSinServidor(ruta, opciones);
  }
  const respuesta = await fetch(`${API_URL}${ruta}`, opciones);

  if (!respuesta.ok) {
    const error = new Error(`Error ${respuesta.status} al pedir ${ruta}`);
    error.estado = respuesta.status;
    throw error;
  }
  if (respuesta.status === 204) {
    return null;
  }
  return respuesta.json();
}