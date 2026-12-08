// App.tsx — el mapa de rutas de la aplicación.
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './componentes/Layout.tsx';
import { NoEncontrado } from './componentes/NoEncontrado.tsx';
import { RutaProtegida } from './componentes/RutaProtegida.tsx';
import { PaginaClases } from './paginas/PaginaClases.tsx';
import { PaginaClase } from './paginas/PaginaClase.tsx';
import PaginaEntrar from './paginas/PaginaEntrar.tsx';
import PaginaRegistro from './paginas/PaginaRegistro.tsx';
import { PaginaMisInscripciones } from './paginas/PaginaMisInscripciones.tsx';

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
