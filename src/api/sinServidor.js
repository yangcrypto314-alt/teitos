// Versión publicada (GitHub Pages, Vercel): allí no hay json-server.
// Las viviendas y convocatorias salen de db.original.json, que va dentro de la web,
// y las solicitudes se guardan en el navegador (localStorage) de cada persona.
// Imita las respuestas de json-server para que el resto de la app no note la diferencia.

// Con «?url» Vite copia el fichero a la web y nos da su dirección, para pedirlo con fetch.
import urlDatos from '../../db.original.json?url';

const CLAVE_SOLICITUDES = 'teitos-solicitudes';

let datosIniciales;
async function cargarDatos() {
  if (!datosIniciales) {
    const respuesta = await fetch(urlDatos);
    if (!respuesta.ok) {
      const error = new Error(`Error ${respuesta.status} al pedir los datos`);
      // Si falta el fichero es un fallo de la web, no «esa vivienda no existe» (404)
      error.estado = 500;
      throw error;
    }
    datosIniciales = await respuesta.json();
  }
  return datosIniciales;
}

function leerSolicitudes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SOLICITUDES)) ?? [];
  } catch {
    return [];
  }
}

function guardarSolicitudes(lista) {
  try {
    localStorage.setItem(CLAVE_SOLICITUDES, JSON.stringify(lista));
  } catch {
    // Si no se puede guardar hay que avisar: nunca decir «enviada» sin haberla guardado.
    throw new Error('el navegador no permite guardar datos');
  }
}

function noEncontrado(ruta) {
  const error = new Error(`Error 404 al pedir ${ruta}`);
  error.estado = 404;
  return error;
}

function nuevoId() {
  return Math.random().toString(16).slice(2, 6);
}

export async function pedirSinServidor(ruta, opciones = {}) {
  const metodo = (opciones.method ?? 'GET').toUpperCase();
  const [, coleccion, idTexto] = ruta.split('?')[0].split('/');
  const id = idTexto === undefined ? undefined : decodeURIComponent(idTexto);
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;

  if (coleccion === 'solicitudes') {
    const lista = leerSolicitudes();
    const posicion = lista.findIndex((s) => String(s.id) === id);

    if (metodo === 'GET') {
      if (id === undefined) return lista;
      if (posicion === -1) throw noEncontrado(ruta);
      return lista[posicion];
    }
    if (metodo === 'POST') {
      const nueva = { ...cuerpo, id: cuerpo?.id ?? nuevoId() };
      guardarSolicitudes([...lista, nueva]);
      return nueva;
    }
    if (posicion === -1) throw noEncontrado(ruta);
    if (metodo === 'PUT' || metodo === 'PATCH') {
      const actualizada =
        metodo === 'PUT' ? { ...cuerpo, id: lista[posicion].id } : { ...lista[posicion], ...cuerpo };
      lista[posicion] = actualizada;
      guardarSolicitudes(lista);
      return actualizada;
    }
    if (metodo === 'DELETE') {
      const [borrada] = lista.splice(posicion, 1);
      guardarSolicitudes(lista);
      return borrada;
    }
  }

  const datos = await cargarDatos();
  const elementos = datos[coleccion];
  if (!Array.isArray(elementos) || metodo !== 'GET') throw noEncontrado(ruta);
  if (id === undefined) return elementos;
  const elemento = elementos.find((e) => String(e.id) === id);
  if (!elemento) throw noEncontrado(ruta);
  return elemento;
}
