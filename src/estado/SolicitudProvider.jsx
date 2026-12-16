import { useEffect, useMemo, useReducer } from 'react';
import { SolicitudContext } from './solicitudContext.js';
import { solicitudReducer } from './solicitudReducer.js';
import { guardarEstado, leerEstado } from './almacenSolicitud.js';
import useUsuario from '../hooks/useUsuario.js';

// La selección y el borrador sobreviven a recargar la página.
// El nombre y el correo de la cuenta rellenan el formulario si están vacíos.
function cargarEstado(usuario) {
  const estado = leerEstado(usuario?.id);
  if (!usuario) return estado;
  const { borrador } = estado;
  return {
    ...estado,
    borrador: {
      ...borrador,
      nombre: borrador.nombre || usuario.nombre,
      email: borrador.email || usuario.email,
    },
  };
}

function ProviderDeUsuario({ usuario, children }) {
  const [estado, dispatch] = useReducer(solicitudReducer, usuario, cargarEstado);
  const usuarioId = usuario?.id;

  useEffect(() => {
    guardarEstado(usuarioId, estado);
  }, [usuarioId, estado]);

  const valor = useMemo(() => ({ estado, dispatch }), [estado]);

  return (
    <SolicitudContext.Provider value={valor}>
      {children}
    </SolicitudContext.Provider>
  );
}

export default function SolicitudProvider({ children }) {
  const { usuario } = useUsuario();
  // Con otra «key» React empieza de cero: al cambiar de usuario no se mezclan los datos
  return (
    <ProviderDeUsuario key={usuario?.id ?? 'invitado'} usuario={usuario}>
      {children}
    </ProviderDeUsuario>
  );
}
