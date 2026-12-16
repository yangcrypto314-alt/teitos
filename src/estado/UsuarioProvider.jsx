import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../api/supabase.js';
import * as google from '../api/cuentasGoogle.js';
import * as simuladas from '../api/cuentas.js';
import { UsuarioContext } from './usuarioContext.js';
import { borrarEstado, pasarInvitadoAUsuario } from './almacenSolicitud.js';

// Quién ha iniciado sesión (null = nadie) y las acciones sobre su cuenta.
// Con Supabase configurado se entra con Google; sin él (npm start) las cuentas son simuladas.
export default function UsuarioProvider({ children }) {
  const [usuario, setUsuario] = useState(() => (supabase ? null : simuladas.leerSesion()));
  // Supabase tarda un momento en recuperar la sesión guardada
  const [cargando, setCargando] = useState(Boolean(supabase));

  useEffect(() => {
    if (supabase) {
      return google.escucharSesion((nuevo) => {
        if (nuevo) pasarInvitadoAUsuario(nuevo.id); // conserva las viviendas elegidas antes de entrar
        setUsuario(nuevo);
        setCargando(false);
      });
    }
    // Si se entra o se sale en otra pestaña, esta también se entera
    function alCambiar(e) {
      if (e.key === simuladas.CLAVE_SESION || e.key === null) setUsuario(simuladas.leerSesion());
    }
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, []);

  const valor = useMemo(() => {
    if (supabase) {
      return {
        usuario,
        cargando,
        conGoogle: true,
        entrarConGoogle: google.entrarConGoogle,
        cerrarSesion: google.cerrarSesion,
        cambiarNombre: google.cambiarNombre,
        eliminarCuenta: async () => {
          await google.eliminarCuenta();
          borrarEstado(usuario.id);
        },
      };
    }

    function entrarCon(nuevo) {
      pasarInvitadoAUsuario(nuevo.id);
      setUsuario(nuevo);
    }
    return {
      usuario,
      cargando,
      conGoogle: false,
      registrar: async (datos) => entrarCon(await simuladas.registrar(datos)),
      iniciarSesion: async (datos) => entrarCon(await simuladas.iniciarSesion(datos)),
      cerrarSesion: async () => {
        simuladas.cerrarSesion();
        setUsuario(null);
      },
      cambiarNombre: async (nombre) => setUsuario(simuladas.cambiarNombre(usuario.id, nombre)),
      cambiarContrasena: (actual, nueva) => simuladas.cambiarContrasena(usuario.id, actual, nueva),
      eliminarCuenta: async () => {
        simuladas.eliminarCuenta(usuario.id);
        borrarEstado(usuario.id);
        setUsuario(null);
      },
    };
  }, [usuario, cargando]);

  return <UsuarioContext.Provider value={valor}>{children}</UsuarioContext.Provider>;
}
