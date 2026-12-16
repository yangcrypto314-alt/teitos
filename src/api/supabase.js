import { createClient } from '@supabase/supabase-js';

// Dirección y clave PÚBLICA del proyecto (ver .env.example). Los permisos los pone RLS en la base de datos.
const url = import.meta.env.VITE_SUPABASE_URL;
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// null = sin configurar: la web usa json-server (local) o los datos incluidos (publicada)
export const supabase = url && clave ? createClient(url, clave, { auth: { flowType: 'pkce' } }) : null;
