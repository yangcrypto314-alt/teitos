import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import Boton from '../componentes/comunes/Boton.jsx';
import CampoTexto from '../componentes/comunes/CampoTexto.jsx';
import MensajeError from '../componentes/comunes/MensajeError.jsx';
import useUsuario from '../hooks/useUsuario.js';
import { validarAcceso, validarRegistro } from '../utilidades/validaciones.js';
import styles from './Acceso.module.css';

const VACIO = { nombre: '', email: '', contrasena: '', repetida: '' };

// La misma página sirve para entrar (/acceder) y para crear cuenta (/registro)
export default function Acceso({ modo }) {
  const esRegistro = modo === 'registro';
  const { usuario, registrar, iniciarSesion } = useUsuario();
  const { state } = useLocation();
  const [datos, setDatos] = useState(VACIO);
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState(null);

  // Con sesión no hay nada que hacer aquí: se vuelve a la página que se quería abrir
  if (usuario) return <Navigate to={state?.desde ?? '/cuenta'} replace />;

  const errores = esRegistro ? validarRegistro(datos) : validarAcceso(datos);

  const campo = (nombre) => ({
    id: nombre,
    valor: datos[nombre],
    onCambiar: (valor) => {
      setDatos((d) => ({ ...d, [nombre]: valor }));
      setFallo(null);
    },
    onSalir: () => {
      if (datos[nombre]) setTocados((t) => ({ ...t, [nombre]: true }));
    },
    error:
      (tocados[nombre] && errores[nombre]) ||
      (fallo?.campo === nombre ? fallo.message : undefined),
  });

  async function enviar(e) {
    e.preventDefault();
    if (Object.keys(errores).length > 0) {
      setTocados({ nombre: true, email: true, contrasena: true, repetida: true });
      return;
    }
    setEnviando(true);
    setFallo(null);
    try {
      await (esRegistro ? registrar(datos) : iniciarSesion(datos));
    } catch (error) {
      setFallo(error);
      setEnviando(false);
    }
  }

  return (
    <section className={styles.pagina}>
      <h1 className={styles.titulo}>{esRegistro ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
      <p className={styles.entrada}>
        {state?.desde === '/solicitud'
          ? 'Necesitas una cuenta para hacer la solicitud. Las viviendas que has elegido se conservan.'
          : 'Con tu cuenta puedes enviar, consultar y modificar tu solicitud.'}
      </p>

      <form className={`${styles.panel} ${styles.formulario}`} noValidate onSubmit={enviar}>
        {esRegistro && <CampoTexto {...campo('nombre')} etiqueta="Nombre" autoComplete="given-name" />}
        <CampoTexto {...campo('email')} etiqueta="Correo electrónico" tipo="email" autoComplete="email" />
        <CampoTexto
          {...campo('contrasena')}
          etiqueta="Contraseña"
          tipo="password"
          ayuda={esRegistro ? 'Mínimo 8 caracteres, con alguna letra y algún número' : undefined}
          autoComplete={esRegistro ? 'new-password' : 'current-password'}
        />
        {esRegistro && (
          <CampoTexto
            {...campo('repetida')}
            etiqueta="Repite la contraseña"
            tipo="password"
            autoComplete="new-password"
          />
        )}
        {fallo && !fallo.campo && <MensajeError>{fallo.message}</MensajeError>}
        <Boton type="submit" disabled={enviando}>
          {enviando ? 'Un momento…' : esRegistro ? 'Crear cuenta' : 'Entrar'}
        </Boton>
      </form>

      <p>
        {esRegistro ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
        <Link to={esRegistro ? '/acceder' : '/registro'} state={state}>
          {esRegistro ? 'Inicia sesión' : 'Crea una'}
        </Link>
      </p>
      <p className={styles.aviso}>
        Ejercicio de clase: la cuenta solo existe en este navegador. No uses una contraseña que
        tengas en otro sitio.
      </p>
    </section>
  );
}
