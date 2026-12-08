// sesion/SesionContext.tsx — el contexto de sesión: contexto + proveedor + hook.
// Guarda quién inició sesión y su token. La sesión sobrevive a recargar la página
// porque se copia a localStorage y se lee de ahí al arrancar.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { entrar as entrarApi, registrar as registrarApi } from '../servicios/sesion.ts';
import { borrarSesion, guardarSesion, leerSesion } from '../servicios/almacenSesion.ts';
import { registrarAlExpirarSesion } from '../servicios/api.ts';
import { useInscripciones } from '../almacen/useInscripciones.ts';
import type { Sesion, Usuario } from '../tipos.ts';

// Lo que ve cualquier componente que use useSesion().
interface SesionContextoValor {
  usuario: Usuario | null; // null = nadie ha entrado
  token: string | null;
  sesionExpirada: boolean; // true cuando la API respondió 401 y la sesión se cerró sola
  entrar: (correo: string, password: string) => Promise<void>;
  registrar: (nombre: string, correo: string, password: string) => Promise<void>;
  salir: () => void;
}

// null = "no hay proveedor arriba": así useSesion puede detectar el uso fuera del proveedor.
const SesionContext = createContext<SesionContextoValor | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  // Inicializador perezoso: lee localStorage UNA vez, al montar (no en cada render).
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion());
  const [sesionExpirada, setSesionExpirada] = useState(false);

  // Práctica 17: el interceptor de respuesta de api.ts llama a esta función cuando la API
  // responde 401. Él ya borró localStorage; aquí se limpia el estado para que la app se repinte.
  useEffect(() => {
    return registrarAlExpirarSesion(() => {
      setSesion(null);
      setSesionExpirada(true);
    });
  }, []);

  // Guarda en localStorage (para sobrevivir al refresh) y en el estado (para repintar).
  function iniciar(nueva: Sesion) {
    guardarSesion(nueva);
    setSesion(nueva);
    setSesionExpirada(false);
  }

  // Práctica 18: el store de inscripciones sigue a la sesión. Un solo efecto cubre todos los casos:
  // entrar, registrarse, recargar la página con sesión guardada (llenan), y salir o un 401 (vacían).
  const correo = sesion?.usuario.correo;
  useEffect(() => {
    if (correo) {
      void useInscripciones.getState().cargar();
    } else {
      useInscripciones.getState().vaciar();
    }
  }, [correo]);

  async function entrar(correo: string, password: string) {
    iniciar(await entrarApi(correo, password)); // si falla, lanza y no se guarda nada
  }

  async function registrar(nombre: string, correo: string, password: string) {
    iniciar(await registrarApi(nombre, correo, password)); // quien se registra ya queda con sesión
  }

  function salir() {
    borrarSesion();
    setSesion(null);
    setSesionExpirada(false);
  }

  const valor: SesionContextoValor = {
    usuario: sesion?.usuario ?? null,
    token: sesion?.token ?? null,
    sesionExpirada,
    entrar,
    registrar,
    salir,
  };

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

// El hook propio para leer la sesión.
export function useSesion(): SesionContextoValor {
  const contexto = useContext(SesionContext);
  if (contexto === null) {
    // Sin esta línea, el error sería un confuso "Cannot destructure property of null".
    throw new Error('useSesion debe usarse dentro de <SesionProvider>.');
  }
  return contexto;
}
