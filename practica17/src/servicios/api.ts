// servicios/api.ts — RECURSO: se copia del código base (es el de la Práctica 14).
// UNA instancia de Axios para toda la app. Nadie más importa axios.
// Práctica 16: un interceptor de petición que manda el token.
// Práctica 17: un interceptor de respuesta que cierra la sesión cuando la API responde 401.
import axios from 'axios';
import { borrarSesion, leerSesion } from './almacenSesion.ts';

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

// api.ts no es un componente y no puede cambiar el estado de React. Por eso el contexto de
// sesión le REGISTRA aquí una función, y el interceptor la llama cuando la sesión deja de valer.
let alExpirarSesion: (() => void) | null = null;

export function registrarAlExpirarSesion(funcion: () => void): () => void {
  alExpirarSesion = funcion;
  return () => { alExpirarSesion = null; }; // la limpieza del useEffect que lo registra
}

// Interceptor de RESPUESTA: corre con cada respuesta de la API.
// Las exitosas pasan tal cual; en los errores, si es un 401 con sesión guardada, el token ya
// no sirve (vencido, falso o manipulado): se borra la sesión y se avisa al contexto.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== '/auth/login' && // un 401 al entrar es "Credenciales inválidas", no una sesión vencida
      leerSesion() !== null                  // sin sesión no hay nada que cerrar
    ) {
      borrarSesion();
      alExpirarSesion?.();
    }
    return Promise.reject(error); // el componente que pidió sigue recibiendo el error
  },
);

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
