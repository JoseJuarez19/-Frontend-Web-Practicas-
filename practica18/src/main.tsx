// main.tsx — Ejercicio 1: la aplicación entera va envuelta en <BrowserRouter>.
// BrowserRouter le da a toda la app acceso a la URL del navegador (History API).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
import { SesionProvider } from './sesion/SesionContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      {/* El proveedor envuelve la app: todos los componentes pueden leer la sesión. */}
      <SesionProvider>
        <App />
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
);
