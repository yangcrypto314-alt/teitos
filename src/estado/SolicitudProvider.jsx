import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { supabase } from '../api/supabase.js';
import { buscarMiSolicitud } from '../api/conSupabase.js';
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

  // Con Supabase la solicitud está en el servidor: al entrar se pregunta si ya hay una,
  // porque pudo enviarse desde otro dispositivo
  const hayQueBuscar = Boolean(supabase && usuarioId);
  const [busqueda, setBusqueda] = useState({ version: 0, hecha: -1, error: null });
  const { version } = busqueda;

  useEffect(() => {
    if (!hayQueBuscar) return;
    let activo = true;
    buscarMiSolicitud()
      .then((id) => {
        if (!activo) return;
        dispatch({ tipo: 'sincronizada', id });
        setBusqueda((b) => ({ ...b, hecha: version, error: null }));
      })
      .catch((error) => {
        if (activo) setBusqueda((b) => ({ ...b, hecha: version, error }));
      });
    return () => {
      activo = false;
    };
  }, [hayQueBuscar, version]);

  const sincronizar = useCallback(
    () => setBusqueda((b) => ({ ...b, version: b.version + 1 })),
    []
  );
  const sincronizando = hayQueBuscar && busqueda.hecha !== version;
  const errorSincronizar = busqueda.error;

  const valor = useMemo(
    () => ({ estado, dispatch, sincronizando, errorSincronizar, sincronizar }),
    [estado, sincronizando, errorSincronizar, sincronizar]
  );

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
