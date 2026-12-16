import { useContext } from 'react';
import { UsuarioContext } from '../estado/usuarioContext.js';

export default function useUsuario() {
  const contexto = useContext(UsuarioContext);
  if (!contexto) {
    throw new Error('useUsuario debe usarse dentro de UsuarioProvider');
  }
  return contexto;
}
