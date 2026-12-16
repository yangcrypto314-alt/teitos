import { useState } from 'react';
import { retirarSolicitud } from '../api/solicitudes.js';
import Boton from '../componentes/comunes/Boton.jsx';
import CampoTexto from '../componentes/comunes/CampoTexto.jsx';
import MensajeError from '../componentes/comunes/MensajeError.jsx';
import Modal from '../componentes/comunes/Modal.jsx';
import useSolicitud from '../hooks/useSolicitud.js';
import useUsuario from '../hooks/useUsuario.js';
import { validarContrasena } from '../utilidades/validaciones.js';
import styles from './Acceso.module.css';

function FormularioNombre() {
  const { usuario, cambiarNombre } = useUsuario();
  const [nombre, setNombre] = useState(usuario.nombre);
  const [error, setError] = useState(null);
  const [guardado, setGuardado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    if (!nombre.trim()) return setError('Escribe tu nombre.');
    setGuardando(true);
    try {
      await cambiarNombre(nombre);
      setGuardado(true);
    } catch (fallo) {
      setError(`No se ha podido guardar. (${fallo.message})`);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className={`${styles.panel} ${styles.formulario}`} noValidate onSubmit={guardar}>
      <h2>Tus datos</h2>
      <p className={styles.ok}>{usuario.email}</p>
      <CampoTexto
        id="cuenta-nombre"
        etiqueta="Nombre"
        valor={nombre}
        onCambiar={(v) => {
          setNombre(v);
          setError(null);
          setGuardado(false);
        }}
        error={error}
        autoComplete="given-name"
      />
      {guardado && <p className={styles.ok} role="status">✓ Nombre guardado.</p>}
      <div className={styles.botones}>
        <Boton type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar nombre'}</Boton>
      </div>
    </form>
  );
}

function FormularioContrasena() {
  const { cambiarContrasena } = useUsuario();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    const encontrados = {};
    if (!actual) encontrados.actual = 'Escribe tu contraseña actual.';
    const errorNueva = validarContrasena(nueva);
    if (errorNueva) encontrados.nueva = errorNueva;
    setErrores(encontrados);
    setGuardada(false);
    if (Object.keys(encontrados).length > 0) return;

    setGuardando(true);
    try {
      await cambiarContrasena(actual, nueva);
      setActual('');
      setNueva('');
      setGuardada(true);
    } catch (fallo) {
      setErrores({ [fallo.campo ?? 'general']: fallo.message });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className={`${styles.panel} ${styles.formulario}`} noValidate onSubmit={guardar}>
      <h2>Cambiar contraseña</h2>
      <CampoTexto
        id="cuenta-actual"
        etiqueta="Contraseña actual"
        tipo="password"
        valor={actual}
        onCambiar={setActual}
        error={errores.actual}
        autoComplete="current-password"
      />
      <CampoTexto
        id="cuenta-nueva"
        etiqueta="Contraseña nueva"
        tipo="password"
        valor={nueva}
        onCambiar={setNueva}
        error={errores.nueva}
        ayuda="Mínimo 8 caracteres, con alguna letra y algún número"
        autoComplete="new-password"
      />
      {errores.general && <MensajeError>{errores.general}</MensajeError>}
      {guardada && <p className={styles.ok} role="status">✓ Contraseña cambiada.</p>}
      <div className={styles.botones}>
        <Boton type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Cambiar contraseña'}
        </Boton>
      </div>
    </form>
  );
}

export default function Cuenta() {
  const { usuario, conGoogle, cerrarSesion, eliminarCuenta } = useUsuario();
  const { estado } = useSolicitud();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState(null);
  const [errorSalir, setErrorSalir] = useState(null);

  async function salir() {
    setErrorSalir(null);
    try {
      await cerrarSesion();
    } catch {
      setErrorSalir('No se ha podido cerrar la sesión. Inténtalo de nuevo.');
    }
  }

  async function confirmarEliminar() {
    setEliminando(true);
    setError(null);
    try {
      if (estado.solicitudId && !conGoogle) {
        // En Supabase la base de datos la borra sola (on delete cascade).
        // Con la cuenta se borra también su solicitud; si ya no existe (404), se sigue
        await retirarSolicitud(estado.solicitudId).catch((fallo) => {
          if (fallo.estado !== 404) throw fallo;
        });
      }
      eliminarCuenta();
    } catch (fallo) {
      setError(fallo.message);
      setEliminando(false);
    }
  }

  return (
    <section className={`${styles.pagina} ${styles.ancha}`}>
      <h1 className={styles.titulo}>Hola, {usuario.nombre}</h1>
      <p className={styles.entrada}>Gestiona tu cuenta y consulta tu solicitud.</p>
      <div className={`${styles.panel} ${styles.botones}`}>
        <Boton to="/mi-solicitud">Ver mi solicitud</Boton>
        <Boton variante="secundario" onClick={salir}>Cerrar sesión</Boton>
      </div>

      {errorSalir && <MensajeError>{errorSalir}</MensajeError>}

      <FormularioNombre />
      {!conGoogle && <FormularioContrasena />}

      <div className={styles.panel}>
        <h2>Eliminar cuenta</h2>
        <p>Se borrarán tu cuenta en Queisiños y tu solicitud.{conGoogle && ' Tu cuenta de Google no cambia.'}</p>
        <Boton variante="peligro" onClick={() => setModalAbierto(true)}>Eliminar mi cuenta</Boton>
      </div>

      <Modal
        abierto={modalAbierto}
        titulo="¿Eliminar tu cuenta?"
        onCerrar={() => setModalAbierto(false)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setModalAbierto(false)} disabled={eliminando}>
              Cancelar
            </Boton>
            <Boton variante="peligro" onClick={confirmarEliminar} disabled={eliminando}>
              {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
            </Boton>
          </>
        }
      >
        <p>Se borrarán tu cuenta y tu solicitud. No se puede deshacer.</p>
        {error && <MensajeError>No se ha podido eliminar la cuenta. ({error})</MensajeError>}
      </Modal>
    </section>
  );
}
