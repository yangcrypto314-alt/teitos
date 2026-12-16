import { useEffect, useMemo, useState } from 'react';
import * as cuentas from '../api/cuentas.js';
import { UsuarioContext } from './usuarioContext.js';
import { borrarEstado, pasarInvitadoAUsuario } from './almacenSolicitud.js';

// Quién ha iniciado sesión (null = nadie) y las acciones sobre su cuenta
export default function UsuarioProvider({ children }) {
  const [usuario, setUsuario] = useState(cuentas.leerSesion);

  // Si se entra o se sale en otra pestaña, esta también se entera
  useEffect(() => {
    function alCambiar(e) {
      if (e.key === cuentas.CLAVE_SESION || e.key === null) setUsuario(cuentas.leerSesion());
    }
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, []);

  const valor = useMemo(() => {
    function entrarCon(nuevo) {
      pasarInvitadoAUsuario(nuevo.id); // conserva las viviendas elegidas antes de entrar
      setUsuario(nuevo);
    }
    return {
      usuario,
      registrar: async (datos) => entrarCon(await cuentas.registrar(datos)),
      iniciarSesion: async (datos) => entrarCon(await cuentas.iniciarSesion(datos)),
      cerrarSesion: () => {
        cuentas.cerrarSesion();
        setUsuario(null);
      },
      cambiarNombre: (nombre) => setUsuario(cuentas.cambiarNombre(usuario.id, nombre)),
      cambiarContrasena: (actual, nueva) => cuentas.cambiarContrasena(usuario.id, actual, nueva),
      eliminarCuenta: () => {
        cuentas.eliminarCuenta(usuario.id);
        borrarEstado(usuario.id);
        setUsuario(null);
      },
    };
  }, [usuario]);

  return <UsuarioContext.Provider value={valor}>{children}</UsuarioContext.Provider>;
}
