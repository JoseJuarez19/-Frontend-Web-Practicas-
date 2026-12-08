# Práctica 17 – El gimnasio: rutas protegidas e inscripciones

Continuación de la Práctica 16. Ahora hay páginas que **necesitan sesión** (Mis inscripciones), el botón
**Inscribirme** hace la inscripción contra la API, y un interceptor de respuesta **cierra la sesión** cuando la API
responde 401.

## Cómo correrlo

1. `gimnasio-backend` corriendo en `http://localhost:3000` (con el seeder; contraseña de las cuentas: `gimnasio2026`).
2. En esta carpeta:

```bash
npm install
npm run dev        # http://localhost:5173
```

Cuentas de prueba: `karla@itson.mx` y `omar@itson.mx` (miembros), `ana@itson.mx` (entrenador), `admin@itson.mx`.
Para volver los datos a su estado original: `npx prisma db seed` (en el backend).

## Qué se agregó

| Archivo | Para qué |
|---|---|
| `src/servicios/gimnasio.ts` | `inscribirse(horarioId)` y `traerMisInscripciones()` |
| `src/hooks/useMisInscripciones.ts` | Hook que pide las inscripciones propias (código base) |
| `src/paginas/PaginaMisInscripciones.tsx` | Lista de inscripciones, a partir del HTML del código base |
| `src/componentes/RutaProtegida.tsx` | Ruta de layout: sin sesión manda a `/entrar` y recuerda a dónde se iba |
| `src/App.tsx` | `mis-inscripciones` dentro de `<RutaProtegida>` |
| `src/paginas/PaginaEntrar.tsx` | Después de entrar, regresa a la página a la que se quería ir |
| `src/paginas/PaginaClase.tsx` | Botón **Inscribirme**: sin sesión → `/entrar`; con sesión → inscribe y muestra un aviso |
| `src/hooks/useClase.ts` | `refrescar()`: vuelve a pedir la clase sin «Cargando…» para actualizar los lugares |
| `src/servicios/api.ts` | Interceptor de **respuesta**: ante un 401 borra la sesión y avisa al contexto |
| `src/sesion/SesionContext.tsx` | Se registra para recibir el aviso del interceptor (`sesionExpirada`) |

## Cómo funciona

- **Ruta protegida:** `<RutaProtegida>` es una ruta de layout. Si no hay `usuario`, devuelve
  `<Navigate to="/entrar" replace state={{ desde: ... }} />`; si hay, pinta un `<Outlet />`. `PaginaEntrar` lee ese
  `desde` con `useLocation` y, al iniciar sesión, navega ahí (si no hay, a `/clases`).
- **Inscribirme:** sin sesión navega a `/entrar` (recordando la clase); con sesión hace `POST /inscripciones` con **sólo**
  `{ horarioId }`, muestra un aviso verde y vuelve a pedir la clase. Si la API responde 409 o 403, el aviso rojo
  muestra el mensaje que manda la API.
- **Interceptor de respuesta:** `api.ts` no es un componente, así que no puede cambiar el estado de React. El
  contexto de sesión le registra una función (`registrarAlExpirarSesion`); cuando llega un 401 con sesión guardada,
  el interceptor borra `localStorage` y la llama. Entonces el contexto pone `usuario = null`, el encabezado vuelve a
  mostrar **Entrar** y, si estabas en una ruta protegida, `RutaProtegida` te manda a `/entrar`. El 401 de
  `/auth/login` se ignora: ahí significa «credenciales inválidas», no «sesión vencida».

## Mapa de rutas

| URL | Qué muestra |
|---|---|
| `/` | Redirige a `/clases` |
| `/clases` · `/clases/:id` | Catálogo y detalle (con Inscribirme) |
| `/entrar` · `/registro` | Iniciar sesión y crear cuenta |
| `/mis-inscripciones` | **Protegida**: sólo con sesión |
| cualquier otra | 404 dentro del layout |

---

## Preguntas

### Ejercicio 1

**¿La ruta protegida hace segura la aplicación? ¿Qué es lo que de verdad protege los datos?**

**No.** `<RutaProtegida>` sólo cuida la **comodidad de la interfaz**: evita que alguien sin sesión vea una pantalla
vacía o llena de errores. Pero todo el código de React corre en el navegador de quien usa la página, y esa persona
puede modificarlo, escribir una sesión falsa en `localStorage` para que la app crea que hay un usuario, o saltarse la
interfaz y llamar a la API directamente (curl, Postman). Nada de lo que está en el cliente se puede considerar seguro.

Lo que **de verdad protege los datos es el servidor**: el guard JWT de `gimnasio-backend` revisa en **cada** petición
que el token exista, esté bien **firmado** con la clave secreta (que sólo conoce el servidor) y no haya vencido; si no,
responde **401** y no entrega nada. Además aplica las reglas de autorización (rol y dueño de los datos) y responde
**403** cuando alguien válido intenta algo que no le corresponde. Aunque alguien se salte la ruta protegida del
frontend, `GET /inscripciones/mias` seguiría respondiendo 401 sin un token válido.

**Comprobación con curl** (sin token → 401):

```bash
curl.exe -i http://localhost:3000/inscripciones/mias
```

(En PowerShell hay que escribir `curl.exe`; `curl` solo es un alias de otro comando.) Captura en la sección Evidencias.

### Ejercicio 2

**¿Por qué no se manda el `miembroId` al inscribirse?**

Porque **el cliente no es de fiar**. Si el frontend mandara el `miembroId`, cualquiera podría cambiarlo (con las
herramientas del navegador o con curl) e inscribir a *otra persona* haciéndose pasar por ella. En cambio, el servidor
saca el `miembroId` del **token**, que va firmado y no se puede alterar sin la clave secreta: así la inscripción
siempre es de quien de verdad inició sesión. Por eso el frontend manda sólo `{ horarioId }`. De hecho, el backend
rechaza con **403** a un miembro que intente mandar el id de otro, y sólo el entrenador y el admin pueden inscribir a
cualquiera.

**¿Qué diferencia hay entre un 401 y un 403?**

- **401 Unauthorized** (*no autenticado*): el servidor **no sabe quién eres**, porque no mandaste token o el token es
  inválido, falso o está vencido. Se arregla **volviendo a iniciar sesión**. Por eso el interceptor, ante un 401,
  cierra la sesión y manda a `/entrar`.
- **403 Forbidden** (*no autorizado*): el servidor **sí sabe quién eres**, pero tu cuenta **no tiene permiso** para
  eso (por ejemplo, una cuenta de entrenador que intenta inscribirse, porque no es miembro). Volver a entrar no
  arregla nada, así que la sesión **no se cierra**: sólo se muestra el mensaje de la API.

En resumen: 401 = «no te conozco»; 403 = «te conozco, pero no puedes».

---

## Evidencias

### Redirección a /entrar y el regreso
![Redirección a /entrar](evidencias/01-redireccion-entrar.png)
![Regreso a Mis inscripciones](evidencias/02-regreso-mis-inscripciones.png)

### Inscripción exitosa
![Inscripción exitosa](evidencias/03-inscripcion-exitosa.png)

### Error 409
![409](evidencias/04-error-409.png)

### Error 403
![403](evidencias/05-error-403.png)

### Token falso cerrando la sesión
![Token falso](evidencias/06-token-falso-sesion-cerrada.png)

### curl sin token
![curl sin token](evidencias/07-curl-sin-token-401.png)
