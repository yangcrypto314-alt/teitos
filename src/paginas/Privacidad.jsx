import styles from './Privacidad.module.css'

// Qué datos guarda la web publicada y cómo borrarlos (Google pide esta página para abrir el acceso)
export default function Privacidad() {
  return (
    <article className={styles.texto}>
      <h1>Privacidad</h1>
      <p>
        Queisiños es un ejercicio de clase sin validez oficial. No escribas un DNI ni datos reales en la solicitud.
      </p>

      <h2>Qué datos se guardan</h2>
      <ul>
        <li><strong>Al entrar con Google:</strong> tu nombre, tu correo y tu foto de perfil. Nunca tu contraseña.</li>
        <li><strong>Al enviar una solicitud:</strong> los datos que escribes en el formulario y las viviendas que eliges.</li>
        <li><strong>En tu navegador:</strong> la sesión y el borrador de la solicitud, para no perderlos al recargar.</li>
      </ul>

      <h2>Para qué se usan</h2>
      <p>
        Solo para que puedas entrar y enviar, ver, modificar o retirar tu solicitud. No hay publicidad ni se venden o
        ceden los datos.
      </p>

      <h2>Dónde están y quién los ve</h2>
      <p>
        En una base de datos de Supabase, en Europa. Cada persona solo puede ver y cambiar su propia solicitud; quien
        administra el proyecto tiene acceso a la base de datos.
      </p>

      <h2>Cómo borrarlos</h2>
      <p>
        En «Mi cuenta» → «Eliminar mi cuenta» se borran la cuenta y la solicitud al momento. Si tienes dudas, escribe
        al correo de asistencia que aparece en la pantalla de acceso de Google.
      </p>
    </article>
  )
}
