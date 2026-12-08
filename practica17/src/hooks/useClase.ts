// hooks/useClase.ts — RECURSO con parámetro: pide UNA clase por su id.
// Igual que useClases, pero el id está en las dependencias del efecto: cada vez
// que cambia (de /clases/1 a /clases/2) se limpia el efecto anterior y se pide la nueva.
import { useEffect, useRef, useState } from 'react';
import { traerClase } from '../servicios/gimnasio.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { ClaseConHorarios } from '../tipos.ts';

export function useClase(id: number) {
  const [clase, setClase] = useState<ClaseConHorarios | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const idActual = useRef(id); // el id vigente, para ignorar respuestas de un id anterior

  useEffect(() => {
    idActual.current = id;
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

  // Práctica 17: vuelve a pedir la clase SIN poner «Cargando…» ni borrar lo que ya se ve.
  // Se usa después de inscribirse para que los lugares disponibles estén al día.
  async function refrescar() {
    try {
      const actualizada = await traerClase(id);
      if (idActual.current === id) setClase(actualizada);
    } catch {
      // Si falla, se queda lo que ya había; la inscripción sí se hizo.
    }
  }

  return { clase, cargando, error, reintentar, refrescar };
}
