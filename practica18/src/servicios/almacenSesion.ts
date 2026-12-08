// servicios/almacenSesion.ts — lo único que toca localStorage.
// Está fuera de React a propósito: lo usan el contexto de sesión (para guardar/borrar)
// y el interceptor de Axios (para leer el token), y éste último no es un componente.
import type { Sesion } from '../tipos.ts';

const CLAVE = 'gimnasio.sesion';

export function leerSesion(): Sesion | null {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (!texto) return null;
    const dato = JSON.parse(texto) as Partial<Sesion>;
    // Si el JSON está dañado o incompleto, es como si no hubiera sesión.
    if (typeof dato.token === 'string' && dato.usuario) return dato as Sesion;
    return null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: Sesion): void {
  localStorage.setItem(CLAVE, JSON.stringify(sesion));
}

export function borrarSesion(): void {
  localStorage.removeItem(CLAVE);
}
