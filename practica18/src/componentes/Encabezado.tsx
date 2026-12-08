// <Encabezado> — la marca, los enlaces y la sesión (Práctica 16: lee el contexto).
// NavLink es un <Link> que además sabe si su ruta es la actual: así se
// pinta el enlace activo sin una línea de JavaScript propio.
import { Link, NavLink } from 'react-router';
import { useSesion } from '../sesion/SesionContext.tsx';
import { useInscripciones } from '../almacen/useInscripciones.ts';

// La clase del enlace según si está activo o no.
function claseEnlace({ isActive }: { isActive: boolean }) {
  return isActive ? 'barra__enlace barra__enlace--activo' : 'barra__enlace';
}

export function Encabezado() {
  const { usuario, salir } = useSesion();
  // Selector: el encabezado sólo se repinta cuando cambia la CANTIDAD de inscripciones.
  const total = useInscripciones((estado) => estado.inscripciones.length);
  const cargandoTotal = useInscripciones((estado) => estado.cargando);

  return (
    <header className="barra">
      <div className="barra__interior">
        <Link to="/" className="barra__marca">
          <img src="/logo.svg" alt="" />
          Gimnasio Titanes
        </Link>

        <nav>
          <ul className="barra__enlaces">
            <li><NavLink to="/clases" className={claseEnlace}>Clases</NavLink></li>
            <li><NavLink to="/mis-inscripciones" className={claseEnlace}>
                Mis inscripciones
                {/* Sólo con sesión; no se muestra un 0 falso mientras llega la primera respuesta. */}
                {usuario && !(cargandoTotal && total === 0) && <span className="barra__contador">{total}</span>}
              </NavLink></li>
          </ul>
        </nav>

        {/* Con sesión: el nombre y Salir. Sin sesión: Entrar. */}
        <div className="barra__sesion">
          {usuario ? (
            <>
              <span className="barra__usuario">{usuario.nombre}</span>
              <button className="boton boton--secundario boton--chico" onClick={salir}>Salir</button>
            </>
          ) : (
            <Link to="/entrar" className="boton boton--chico">Entrar</Link>
          )}
        </div>
      </div>
    </header>
  );
}
