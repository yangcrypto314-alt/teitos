import { estadoInicial } from './solicitudReducer.js';

// Cada usuario tiene su propia selección, borrador y solicitud en localStorage.
// Sin sesión se usa la clave de invitado.
const CLAVE = 'teitos-solicitud';
const claveDe = (usuarioId) => (usuarioId ? `${CLAVE}-${usuarioId}` : CLAVE);

export function leerEstado(usuarioId) {
  try {
    const guardado = localStorage.getItem(claveDe(usuarioId));
    if (guardado) return { ...estadoInicial, ...JSON.parse(guardado) };
  } catch {
    // Sin almacenamiento disponible: se empieza de cero
  }
  return estadoInicial;
}

export function guardarEstado(usuarioId, estado) {
  try {
    localStorage.setItem(claveDe(usuarioId), JSON.stringify(estado));
  } catch {
    // Sin almacenamiento disponible: la app sigue funcionando
  }
}

export function borrarEstado(usuarioId) {
  try {
    localStorage.removeItem(claveDe(usuarioId));
  } catch {
    // Nada que borrar
  }
}

// Al entrar, lo elegido como invitado pasa a la cuenta si esta no tenía nada empezado
export function pasarInvitadoAUsuario(usuarioId) {
  const invitado = leerEstado(null);
  const propio = leerEstado(usuarioId);
  const hayAlgo = (e) => e.seleccion.length > 0 || Boolean(e.solicitudId);
  if (!hayAlgo(invitado)) return;
  if (!hayAlgo(propio)) guardarEstado(usuarioId, invitado);
  borrarEstado(null);
}
