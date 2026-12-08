// App.tsx — el mapa de rutas de la aplicación.
import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './componentes/Layout.tsx';
import { NoEncontrado } from './componentes/NoEncontrado.tsx';
import { RutaProtegida } from './componentes/RutaProtegida.tsx';

// Práctica 18: cada página es un import() dinámico. Vite lo convierte en un archivo (chunk) aparte
// que el navegador sólo descarga la primera vez que se visita la ruta. El <Suspense> que espera la
// descarga está en <Layout>, alrededor del <Outlet />.
// Layout, RutaProtegida y NoEncontrado se quedan normales: se usan siempre o son diminutos.
const PaginaClases = lazy(() => import('./paginas/PaginaClases.tsx'));
const PaginaClase = lazy(() => import('./paginas/PaginaClase.tsx'));
const PaginaEntrar = lazy(() => import('./paginas/PaginaEntrar.tsx'));
const PaginaRegistro = lazy(() => import('./paginas/PaginaRegistro.tsx'));
const PaginaMisInscripciones = lazy(() => import('./paginas/PaginaMisInscripciones.tsx'));

export default function App() {
  return (
    <Routes>
      {/* Ruta de layout: no tiene path, sólo pone el marco (Encabezado + Outlet + Pie). */}
      <Route element={<Layout />}>
        {/* La portada "/" redirige a /clases. replace evita dejar "/" en el historial. */}
        <Route index element={<Navigate to="/clases" replace />} />

        {/* /clases: el catálogo. /clases/:id es su hija: el detalle. */}
        <Route path="clases">
          <Route index element={<PaginaClases />} />
          <Route path=":id" element={<PaginaClase />} />
        </Route>

        {/* Práctica 16: iniciar sesión y crear cuenta. */}
        <Route path="entrar" element={<PaginaEntrar />} />
        <Route path="registro" element={<PaginaRegistro />} />

        {/* Práctica 17: rutas que necesitan sesión. RutaProtegida es otra ruta de layout, anidada
            dentro del Layout: lo que cuelga de ella sólo se ve con sesión. */}
        <Route element={<RutaProtegida />}>
          <Route path="mis-inscripciones" element={<PaginaMisInscripciones />} />
        </Route>

        {/* Cualquier otra dirección. Está DENTRO del layout, por eso lleva encabezado y pie. */}
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
