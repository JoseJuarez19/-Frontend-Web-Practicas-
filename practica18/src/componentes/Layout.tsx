// <Layout> — RECURSO: el marco que comparten todas las páginas.
// Es el mismo <Layout> de la tienda, con una diferencia: en lugar de
// {children} lleva <Outlet />. Outlet es el HUECO donde React Router pinta
// la ruta hija que coincide con la URL.
import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Encabezado } from './Encabezado.tsx';
import { PiePagina } from './PiePagina.tsx';
import { Cargando } from './Cargando.tsx';

export function Layout() {
  return (
    <div className="disposicion">
      <Encabezado />
      <main className="disposicion__contenido">
        {/* Práctica 18: mientras se descarga el archivo de la página (React.lazy), se ve «Cargando…»
            en el hueco; el encabezado y el pie siguen en pantalla porque el Suspense está AQUÍ,
            dentro del layout, y no alrededor de todas las rutas. */}
        <Suspense fallback={<Cargando />}>
          <Outlet />
        </Suspense>
      </main>
      <PiePagina />
    </div>
  );
}
