// hooks/useClase.ts — RECURSO con parámetro: pide UNA clase por su id.
// Igual que useClases, pero el id está en las dependencias del efecto: cada vez
// que cambia (de /clases/1 a /clases/2) se limpia el efecto anterior y se pide la nueva.
import { useEffect, useState } from 'react';
import { traerClase } from '../servicios/gimnasio.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { ClaseConHorarios } from '../tipos.ts';

export function useClase(id: number) {
  const [clase, setClase] = useState<ClaseConHorarios | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true; // si el id cambia antes de que llegue la respuesta, ésta se ignora
    setCargando(true);
    setError(null);
    setClase(null); // no enseñar la clase anterior mientras llega la nueva

    traerClase(id)
      .then((c) => { if (vigente) setClase(c); })
      .catch((e) => { if (vigente) setError(mensajeDeError(e, 'No se pudo conectar con el gimnasio.')); })
      .finally(() => { if (vigente) setCargando(false); });

    return () => { vigente = false; };
  }, [id, intento]); // ← el id en las dependencias

  function reintentar() {
    setIntento((n) => n + 1);
  }

  return { clase, cargando, error, reintentar };
}
