# Práctica 16 – El gimnasio: sesión con contexto y JWT

Continuación de la Práctica 15. Ahora el gimnasio tiene **sesión**: un contexto de React que guarda quién
entró y su token (en `localStorage`), la página de Entrar, la de Registro y un interceptor de Axios que manda
el token en cada petición.

## Cómo correrlo

1. `gimnasio-backend` corriendo en `http://localhost:3000` (con el seeder; contraseña de las cuentas: `gimnasio2026`).
2. En esta carpeta:

```bash
npm install
npm run dev        # http://localhost:5173
```

Cuentas de prueba: `karla@itson.mx` y `omar@itson.mx` (miembros), `ana@itson.mx` (entrenador), `admin@itson.mx`.

## Qué se agregó

| Archivo | Para qué |
|---|---|
| `src/sesion/SesionContext.tsx` | Contexto, `SesionProvider` y el hook `useSesion` |
| `src/servicios/almacenSesion.ts` | Lee, guarda y borra la sesión en `localStorage` (clave `gimnasio.sesion`) |
| `src/servicios/api.ts` | Interceptor de petición: agrega `Authorization: Bearer <token>` |
| `src/servicios/sesion.ts` | `entrar()` y `registrar()` contra la API (código base) |
| `src/paginas/PaginaEntrar.tsx` | Formulario controlado de inicio de sesión |
| `src/paginas/PaginaRegistro.tsx` | Crear cuenta (código base) |
| `src/componentes/Encabezado.tsx` | Con sesión: nombre y **Salir**. Sin sesión: **Entrar** |
| `src/main.tsx` / `src/App.tsx` | `<SesionProvider>` envolviendo la app y las rutas `/entrar` y `/registro` |

## Mapa de rutas

| URL | Qué muestra |
|---|---|
| `/` | Redirige a `/clases` |
| `/clases` · `/clases/:id` | Catálogo y detalle |
| `/entrar` | Iniciar sesión |
| `/registro` | Crear cuenta (queda con sesión iniciada) |
| cualquier otra | 404 dentro del layout |

`/mis-inscripciones` todavía no existe (Práctica 17), por eso cae en el 404.

---

## Preguntas

### Ejercicio 1

**¿Por qué se usa un contexto y no props para la sesión?**

Porque la sesión la necesitan componentes de **lugares muy distintos** del árbol: el `Encabezado` (nombre y Salir),
`PaginaEntrar` y `PaginaRegistro` (para iniciar sesión) y, más adelante, las rutas protegidas. Con props habría que
pasarla desde `App` por `Layout` y por cada componente intermedio, aunque éstos no la usen (*prop drilling*), y
cada componente nuevo obligaría a cambiar toda la cadena. Con un contexto, la sesión vive en un solo lugar (el
proveedor) y **cualquier** componente de abajo la lee directamente con `useSesion()`. Es una sola fuente de verdad:
cuando cambia (entrar, salir), React vuelve a pintar justo los componentes que la consumen.

**¿Qué pasa si un componente usa la sesión fuera del proveedor?**

`useContext` no encuentra ningún proveedor arriba y regresa el **valor por defecto** con el que se creó el contexto,
que aquí es `null`. Si el componente usara ese `null` tal cual, la app se rompería con un error confuso como
*«Cannot destructure property 'usuario' of null»*. Por eso `useSesion` revisa si el contexto es `null` y lanza un
error claro: *«useSesion debe usarse dentro de `<SesionProvider>`»*. Así el error aparece de inmediato y dice cómo
arreglarlo (envolver la app con el proveedor, como se hace en `main.tsx`).

### Ejercicio 2

**¿Dónde se guarda el token y qué riesgo tiene ese lugar?**

El token (junto con el usuario) se guarda en el **`localStorage` del navegador**, bajo la clave `gimnasio.sesion`, y
también en el estado del contexto mientras la app está abierta. Se usa `localStorage` para que la sesión sobreviva
a recargar la página.

El riesgo es que **cualquier JavaScript que se ejecute en la página puede leerlo**
(`localStorage.getItem('gimnasio.sesion')`). Si hay un ataque **XSS** (un script inyectado, una dependencia de npm
comprometida, una extensión maliciosa), el atacante roba el token y puede hacerse pasar por el usuario hasta que
caduque; a diferencia de una cookie `HttpOnly`, `localStorage` no se puede proteger del JavaScript de la página.
Además, el token queda guardado hasta que se haga Salir o se borre el almacenamiento. Mitigaciones: tokens de vida
corta (este backend usa **1 hora**), no inyectar HTML sin sanitizar, una política CSP, o guardar el token en una cookie
`HttpOnly` + `SameSite` (que a su vez exige proteger contra CSRF).

Otro detalle que se comprueba en jwt.io: el JWT está **firmado, no cifrado**. Cualquiera puede leer su contenido
(correo, rol, expiración); lo que no puede hacer es modificarlo sin la clave secreta. Por eso nunca se guardan
secretos dentro de un token.

**Comprobación en la pestaña Red:** al navegar con sesión iniciada, las peticiones a la API (por ejemplo
`GET /clases`) llevan el encabezado `Authorization: Bearer eyJ…`. Ver capturas abajo.

---

## Evidencias

### Error de credenciales
![Error de credenciales](evidencias/01-error-credenciales.png)

### Encabezado con la sesión iniciada
![Encabezado con sesión](evidencias/02-encabezado-con-sesion.png)

### Encabezado Authorization en la pestaña Red
![Authorization en Red](evidencias/03-authorization-red.png)

### Token en jwt.io
![Token en jwt.io](evidencias/04-token-jwt-io.png)

### Cuenta nueva creada con el registro
![Cuenta nueva](evidencias/05-cuenta-nueva-registro.png)
