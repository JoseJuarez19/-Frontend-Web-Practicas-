// paginas/PaginaMisInscripciones.tsx — las clases a las que está inscrita la persona.
// Marcado tomado de html/pagina-mis-inscripciones.html. Sólo se llega aquí con sesión
// (la ruta cuelga de <RutaProtegida>). Práctica 18: lee del store de Zustand.
import { Link } from 'react-router';
import { useInscripciones } from '../almacen/useInscripciones.ts';
import { urlImagen } from '../servicios/api.ts';
import { Cargando } from '../componentes/Cargando.tsx';
import { MensajeError } from '../componentes/MensajeError.tsx';

export default function PaginaMisInscripciones() {
  // Práctica 18: ya no pide sus datos: los lee del store, que se llena al iniciar sesión.
  const inscripciones = useInscripciones((e) => e.inscripciones);
  const cargando = useInscripciones((e) => e.cargando);
  const error = useInscripciones((e) => e.error);
  const cargar = useInscripciones((e) => e.cargar);

  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} onReintentar={cargar} />;

  return (
    <>
      <section className="pagina__encabezado">
        <h1>Mis inscripciones</h1>
        <p className="pagina__bajada">
          {inscripciones.length === 0
            ? 'Todavía no te has inscrito a ninguna clase.'
            : `${inscripciones.length} clase(s) esta semana.`}
        </p>
      </section>

      {inscripciones.length === 0 ? (
        <Link to="/clases" className="boton">Ver las clases</Link>
      ) : (
        <ul className="inscripciones">
          {inscripciones.map((i) => (
            <li key={i.id} className="inscripcion">
              <img className="inscripcion__imagen" src={urlImagen(i.clase.imagen)} alt="" />
              <div>
                <Link to={`/clases/${i.clase.id}`} className="inscripcion__clase">{i.clase.nombre}</Link>
                <div className="inscripcion__meta">
                  {i.horario.dia} · {i.horario.horaInicio} · {i.horario.entrenador}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
