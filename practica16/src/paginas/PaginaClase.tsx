// paginas/PaginaClase.tsx — el detalle de una clase con sus horarios.
// Marcado tomado de html/pagina-clase.html.
import { Link, useNavigate, useParams } from 'react-router';
import { useClase } from '../hooks/useClase.ts';
import { urlImagen } from '../servicios/api.ts';
import { Cargando } from '../componentes/Cargando.tsx';
import { MensajeError } from '../componentes/MensajeError.tsx';
import { NoEncontrado } from '../componentes/NoEncontrado.tsx';

export function PaginaClase() {
  // useParams devuelve TEXTO (string | undefined): lo que viene en la URL siempre es texto.
  const { id } = useParams();
  const numero = Number(id); // "2" → 2; "abc" → NaN

  // Una dirección como /clases/abc no es una clase: se trata como 404.
  if (!Number.isInteger(numero)) return <NoEncontrado />;

  return <DetalleClase id={numero} />;
}

// Va aparte para que el hook sólo corra con un id válido (los hooks no pueden ir después de un return).
function DetalleClase({ id }: { id: number }) {
  const { clase, cargando, error, reintentar } = useClase(id);
  const navigate = useNavigate();

  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} onReintentar={reintentar} />;
  if (!clase) return null;

  return (
    <>
      <Link to="/clases" className="detalle__volver">← Todas las clases</Link>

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

                {h.disponibles === 0 ? (
                  <span className="horario__lleno">Lleno</span>
                ) : (
                  // Inscribirse requiere sesión (Práctica 16): por ahora lleva a /entrar.
                  <button className="boton boton--chico" onClick={() => navigate('/entrar')}>
                    Inscribirme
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
