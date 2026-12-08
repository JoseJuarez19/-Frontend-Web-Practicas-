// almacen/useInscripciones.ts — el STORE de Zustand con las inscripciones de la persona.
// Es un estado global que vive FUERA de React: cualquier componente lo lee con
// useInscripciones(selector) y sólo se repinta si cambia lo que seleccionó.
import { create } from 'zustand';
import { traerMisInscripciones } from '../servicios/gimnasio.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { Inscripcion } from '../tipos.ts';

interface EstadoInscripciones {
  inscripciones: Inscripcion[];
  cargando: boolean;
  error: string | null;
  cargar: () => Promise<void>; // pide GET /inscripciones/mias y llena el store
  vaciar: () => void;          // lo deja como al inicio (al salir)
}

// Numera cada carga. Si la persona sale (o llega otra carga) mientras una petición sigue en vuelo,
// su respuesta ya no es la vigente y se ignora: así no se llena el store de alguien que ya salió.
let cargaVigente = 0;

export const useInscripciones = create<EstadoInscripciones>((set) => ({
  inscripciones: [],
  cargando: true, // arranca en true: hasta saber si hay sesión no se muestra «no tienes inscripciones»
  error: null,

  cargar: async () => {
    const esta = ++cargaVigente;
    set({ cargando: true, error: null });
    try {
      const lista = await traerMisInscripciones();
      if (esta === cargaVigente) set({ inscripciones: lista, cargando: false });
    } catch (e) {
      if (esta === cargaVigente) {
        set({ error: mensajeDeError(e, 'No se pudieron cargar tus inscripciones.'), cargando: false });
      }
    }
  },

  vaciar: () => {
    cargaVigente++; // invalida cualquier carga en curso
    set({ inscripciones: [], cargando: false, error: null });
  },
}));
