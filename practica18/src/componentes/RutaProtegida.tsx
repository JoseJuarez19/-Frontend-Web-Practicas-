// <RutaProtegida> — ruta de LAYOUT que deja pasar sólo a quien tiene sesión.
// Sin sesión manda a /entrar, y se acuerda de a dónde se quería ir ("desde") para
// regresar ahí después de iniciar sesión. Con sesión pinta sus rutas hijas en el <Outlet />.
//
// OJO: esto es sólo comodidad de la interfaz. El navegador es de quien lo usa y cualquiera
// puede cambiar este código o llamar a la API directo: lo que de verdad protege los datos es el
// servidor (el guard JWT de gimnasio-backend, que responde 401 sin token válido).
import { Navigate, Outlet, useLocation } from 'react-router';
import { useSesion } from '../sesion/SesionContext.tsx';

export function RutaProtegida() {
  const { usuario } = useSesion();
  const ubicacion = useLocation();

  if (!usuario) {
    // replace: así el botón "Atrás" no regresa a una página que de nuevo rebotaría a /entrar.
    return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />;
  }

  return <Outlet />;
}
