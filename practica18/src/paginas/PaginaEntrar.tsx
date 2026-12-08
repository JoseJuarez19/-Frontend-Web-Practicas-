// paginas/PaginaEntrar.tsx — formulario CONTROLADO de inicio de sesión.
// Marcado tomado de html/pagina-entrar.html.
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useSesion } from '../sesion/SesionContext.tsx';
import { mensajeDeError } from '../servicios/api.ts';

export default function PaginaEntrar() {
  const { entrar, sesionExpirada } = useSesion();
  const navegar = useNavigate();

  // RutaProtegida y el botón Inscribirme mandan aquí con state = { desde: '/ruta/a/la/que/se/quería/ir' }.
  const ubicacion = useLocation();
  const desde = (ubicacion.state as { desde?: unknown } | null)?.desde;
  const destino = typeof desde === 'string' && desde.startsWith('/') ? desde : '/clases';

  // Controlado: el valor de cada <input> vive en el estado de React.
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault(); // sin esto el navegador recargaría la página
    setError(null);
    setEnviando(true);
    try {
      await entrar(correo, password);
      navegar(destino, { replace: true }); // regresa a la página a la que se quería entrar
    } catch (e) {
      // 401 en /auth/login: el mensaje de la API ("Credenciales inválidas").
      setError(mensajeDeError(e, 'No se pudo iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h1>Entrar</h1>
      {sesionExpirada && !error && (
        <p className="aviso aviso--info">Tu sesión terminó. Vuelve a entrar.</p>
      )}
      {error && <p className="aviso aviso--error">{error}</p>}

      <label className="campo">
        <span className="campo__etiqueta">Correo</span>
        <input
          className="campo__control"
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Contraseña</span>
        <input
          className="campo__control"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      <button className="boton boton--ancho" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="formulario__pie">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    </form>
  );
}
