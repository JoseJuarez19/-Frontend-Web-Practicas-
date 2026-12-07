// servicios/api.ts — RECURSO: se copia del código base (es el de la Práctica 14).
// UNA instancia de Axios para toda la app. Nadie más importa axios.
// Práctica 16: ahora lleva un interceptor que manda el token en cada petición.
import axios from 'axios';
import { leerSesion } from './almacenSesion.ts';

// Donde corre gimnasio-backend. VITE_API_URL sólo se usa al desplegar (tutorial de la Semana 10).
export const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const api = axios.create({
  baseURL: URL_API,
  timeout: 5000, // si en 5 s no responde, es error
});

// Interceptor de PETICIÓN: corre antes de que salga cada request de esta instancia.
// Si hay sesión guardada, agrega  Authorization: Bearer <token>.
// Lee de localStorage en cada petición, así siempre usa el token vigente (tras entrar o salir).
api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  // Login y registro son públicos: no necesitan (ni deben llevar) un token viejo.
  const esPublica = config.url === '/auth/login' || config.url === '/auth/registro';
  if (sesion && !esPublica) {
    config.headers.Authorization = `Bearer ${sesion.token}`;
  }
  return config;
});

// El sobre de la Práctica 9B: toda respuesta exitosa llega como { data, meta }.
export interface Sobre<T> {
  data: T;
}

// Las imágenes las sirve la API: /img/clase-01.jpg → http://localhost:3000/img/clase-01.jpg
export function urlImagen(ruta: string): string {
  return `${URL_API}${ruta}`;
}

// El mensaje que se le enseña a la persona cuando algo falla.
export function mensajeDeError(e: unknown, generico: string): string {
  if (axios.isAxiosError(e)) {
    if (e.response?.status === 401 && e.config?.url !== '/auth/login') {
      return 'Tu sesión terminó. Vuelve a entrar.';
    }
    const mensaje = e.response?.data?.message; // 400 trae un arreglo; 404 y 409, un texto
    if (Array.isArray(mensaje)) return mensaje.join('. ');
    if (typeof mensaje === 'string') return mensaje;
  }
  return generico;
}
