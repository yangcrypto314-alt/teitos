// Cuentas de usuario SIMULADAS: viven en el localStorage de este navegador, no en un servidor.
// Sirven para la demo de clase. En una aplicación real las guardaría y comprobaría un servidor.
const CLAVE_USUARIOS = 'teitos-usuarios';
export const CLAVE_SESION = 'teitos-sesion';

const ITERACIONES = 100000;

function leerUsuarios() {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE_USUARIOS));
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    throw new Error('El navegador no permite guardar datos. Revisa si estás en modo privado.');
  }
}

const aHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const deHex = (hex) => Uint8Array.from(hex.match(/../g), (par) => parseInt(par, 16));

// La contraseña nunca se guarda: solo su hash (PBKDF2) con una sal distinta por usuario
async function calcularHash(contrasena, sal) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Este navegador no permite proteger la contraseña. Abre la web con https.');
  }
  const base = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(contrasena), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: deHex(sal), iterations: ITERACIONES }, base, 256
  );
  return aHex(new Uint8Array(bits));
}

async function protegerContrasena(contrasena) {
  const sal = aHex(crypto.getRandomValues(new Uint8Array(16)));
  return { sal, hash: await calcularHash(contrasena, sal) };
}

const normalizarEmail = (email) => email.trim().toLowerCase();

// Lo que ve el resto de la aplicación: sin hash ni sal
const publico = ({ id, nombre, email }) => ({ id, nombre, email });

function errorDeCampo(campo, mensaje) {
  const error = new Error(mensaje);
  error.campo = campo;
  return error;
}

export function leerSesion() {
  try {
    const id = localStorage.getItem(CLAVE_SESION);
    const usuario = leerUsuarios().find((u) => u.id === id);
    return usuario ? publico(usuario) : null;
  } catch {
    return null;
  }
}

export async function registrar({ nombre, email, contrasena }) {
  const correo = normalizarEmail(email);
  const clave = await protegerContrasena(contrasena);
  const usuarios = leerUsuarios();
  if (usuarios.some((u) => u.email === correo)) {
    throw errorDeCampo('email', 'Ya hay una cuenta con este correo. Inicia sesión.');
  }
  const usuario = {
    id: aHex(crypto.getRandomValues(new Uint8Array(8))),
    nombre: nombre.trim(),
    email: correo,
    ...clave,
  };
  guardar(CLAVE_USUARIOS, JSON.stringify([...usuarios, usuario]));
  guardar(CLAVE_SESION, usuario.id);
  return publico(usuario);
}

export async function iniciarSesion({ email, contrasena }) {
  const usuario = leerUsuarios().find((u) => u.email === normalizarEmail(email));
  // Mismo mensaje en los dos casos: no se revela qué correos tienen cuenta
  if (!usuario || (await calcularHash(contrasena, usuario.sal)) !== usuario.hash) {
    throw new Error('El correo o la contraseña no son correctos.');
  }
  guardar(CLAVE_SESION, usuario.id);
  return publico(usuario);
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    // Sin almacenamiento no había sesión guardada
  }
}

function cambiarUsuario(id, cambios) {
  const usuarios = leerUsuarios();
  const actual = usuarios.find((u) => u.id === id);
  if (!actual) throw new Error('Esta cuenta ya no existe.');
  const nuevo = { ...actual, ...cambios };
  guardar(CLAVE_USUARIOS, JSON.stringify(usuarios.map((u) => (u.id === id ? nuevo : u))));
  return publico(nuevo);
}

export function cambiarNombre(id, nombre) {
  return cambiarUsuario(id, { nombre: nombre.trim() });
}

export async function cambiarContrasena(id, actual, nueva) {
  const usuario = leerUsuarios().find((u) => u.id === id);
  if (!usuario || (await calcularHash(actual, usuario.sal)) !== usuario.hash) {
    throw errorDeCampo('actual', 'La contraseña actual no es correcta.');
  }
  return cambiarUsuario(id, await protegerContrasena(nueva));
}

export function eliminarCuenta(id) {
  guardar(CLAVE_USUARIOS, JSON.stringify(leerUsuarios().filter((u) => u.id !== id)));
  cerrarSesion();
}
