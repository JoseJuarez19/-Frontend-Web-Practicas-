// paginas/PaginaClase.tsx — el detalle de una clase con sus horarios.
// Marcado tomado de html/pagina-clase.html.
import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useClase } from '../hooks/useClase.ts';
import { mensajeDeError, urlImagen } from '../servicios/api.ts';
import { inscribirse } from '../servicios/gimnasio.ts';
import { useSesion } from '../sesion/SesionContext.tsx';
import { useInscripciones } from '../almacen/useInscripciones.ts';
import type { Horario } from '../tipos.ts';
import { Cargando } from '../componentes/Cargando.tsx';
import { MensajeError } from '../componentes/MensajeError.tsx';
import { NoEncontrado } from '../componentes/NoEncontrado.tsx';

export default function PaginaClase() {
  // useParams devuelve TEXTO (string | undefined): lo que viene en la URL siempre es texto.
  const { id } = useParams();
  const numero = Number(id); // "2" → 2; "abc" → NaN

  // Una dirección como /clases/abc no es una clase: se trata como 404.
  if (!Number.isInteger(numero)) return <NoEncontrado />;

  return <DetalleClase id={numero} />;
}

// Va aparte para que el hook sólo corra con un id válido (los hooks no pueden ir después de un return).
function DetalleClase({ id }: { id: number }) {
  const { clase, cargando, error, reintentar, refrescar } = useClase(id);
  const { usuario } = useSesion();
  const navigate = useNavigate();
  const ubicacion = useLocation();

  // Práctica 18: los horarios en los que la persona ya está inscrita, tomados del store.
  const inscripciones = useInscripciones((e) => e.inscripciones);
  const cargarInscripciones = useInscripciones((e) => e.cargar);
  const horariosInscritos = useMemo(() => new Set(inscripciones.map((i) => i.horario.id)), [inscripciones]);

  // El aviso de la inscripción (éxito o el mensaje de la API) y qué horario se está inscribiendo.
  const [aviso, setAviso] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);
  const [inscribiendo, setInscribiendo] = useState<number | null>(null);

  async function inscribir(h: Horario) {
    // Sin sesión: a /entrar, recordando que se quería volver a esta clase.
    if (!usuario) {
      navigate('/entrar', { state: { desde: ubicacion.pathname } });
      return;
    }

    setAviso(null);
    setInscribiendo(h.id);
    try {
      await inscribirse(h.id); // sólo el horario: el miembro sale del token
      setAviso({ tipo: 'exito', texto: `Listo: quedaste inscrito el ${h.dia} a las ${h.horaInicio}.` });
      // Vuelve a pedir la clase (lugares al día) y refresca el store (contador y marca de «Inscrito»).
      await Promise.all([refrescar(), cargarInscripciones()]);
    } catch (e) {
      // 409 (ya inscrito / horario lleno) y 403 (cuenta que no es de miembro): el mensaje de la API.
      setAviso({ tipo: 'error', texto: mensajeDeError(e, 'No se pudo completar la inscripción.') });
    } finally {
      setInscribiendo(null);
    }
  }

  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} onReintentar={reintentar} />;
  if (!clase) return null;

  return (
    <>
      <Link to="/clases" className="detalle__volver">← Todas las clases</Link>

      {aviso && (
        <p className={aviso.tipo === 'exito' ? 'aviso aviso--exito' : 'aviso aviso--error'}>{aviso.texto}</p>
      )}

      <article className="detalle">
        <img className="detalle__imagen" src={urlImagen(clase.imagen)} alt={clase.nombre} />
        <div className="detalle__datos">
          <span className={`etiqueta etiqueta--${clase.categoria}`}>{clase.categoria}</span>
          <h1>{clase.nombre}</h1>
          <p className="pagina__bajada">{clase.descripcion} · {clase.duracionMin} min</p>

          <h2>Horarios</h2>
          <ul className="horarios">
            {clase.horarios.map((h) => (
              <li key={h.id} className="horario">
                <div>
                  <div className="horario__dia">{h.dia} · {h.horaInicio}</div>
                  <div className="horario__meta">
                    {h.entrenador} · {h.disponibles} de {h.cupoMaximo} lugares
                  </div>
                </div>

                {horariosInscritos.has(h.id) ? (
                  <span className="horario__inscrito">✓ Inscrito</span>
                ) : h.disponibles === 0 ? (
                  <span className="horario__lleno">Lleno</span>
                ) : (
                  <button
                    className="boton boton--chico"
                    onClick={() => inscribir(h)}
                    disabled={inscribiendo === h.id}
                  >
                    {inscribiendo === h.id ? 'Inscribiendo…' : 'Inscribirme'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  );
}
