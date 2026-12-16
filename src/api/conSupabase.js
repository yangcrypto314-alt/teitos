// Peticiones a Supabase. Responde igual que json-server para que el resto de la app no cambie.
import { supabase } from './supabase.js';

const POR_LOTE = 1000; // Supabase devuelve como mucho 1.000 filas por petición

function comprobar({ data, error, status }) {
  if (error) {
    const fallo = new Error(error.message);
    fallo.estado = status;
    throw fallo;
  }
  return data;
}

async function pedirTodas(tabla) {
  const filas = [];
  for (;;) {
    const lote = comprobar(
      await supabase.from(tabla).select().order('id').range(filas.length, filas.length + POR_LOTE - 1)
    );
    filas.push(...lote);
    if (lote.length < POR_LOTE) return filas;
  }
}

// Solo se envía lo que escribe la persona: id, usuario, fechas y estado los pone la base de datos
const camposEditables = ({ viviendas, solicitante, hogar }) => ({ viviendas, solicitante, hogar });

export async function pedirSupabase(ruta, opciones = {}) {
  const [, tabla, idTexto] = ruta.split('/');
  const metodo = opciones.method ?? 'GET';
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : null;

  if (metodo === 'POST') {
    const fila = { ...camposEditables(cuerpo), convocatoriaId: cuerpo.convocatoriaId };
    return comprobar(await supabase.from(tabla).insert(fila).select().single());
  }
  if (idTexto === undefined) return pedirTodas(tabla);

  const id = Number(decodeURIComponent(idTexto));
  let filas = [];
  if (Number.isSafeInteger(id)) {
    let consulta = supabase.from(tabla);
    if (metodo === 'PUT') consulta = consulta.update(camposEditables(cuerpo)).eq('id', id).select();
    else if (metodo === 'DELETE') consulta = consulta.delete().eq('id', id).select();
    else consulta = consulta.select().eq('id', id);
    filas = comprobar(await consulta);
  }
  if (filas.length === 0) {
    const error = new Error(`Error 404 al pedir ${ruta}`);
    error.estado = 404;
    throw error;
  }
  return filas[0];
}

// RLS solo deja ver la propia: como mucho hay una
export async function buscarMiSolicitud() {
  const filas = comprobar(await supabase.from('solicitudes').select('id').limit(1));
  return filas[0]?.id ?? null;
}
