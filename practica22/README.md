# Práctica 22 – El panel del gimnasio: crear y editar clases

Proyecto Angular (Gimnasio-Admin). Para correrlo, con `gimnasio-backend` (seed recién corrido) en el puerto 3000 con `npm run start:dev`:

```bash
npm install
ng serve
```

Abrir `http://localhost:4200/` y entrar con `admin@itson.mx` / `gimnasio2026`.

## Qué se hizo

- **Ejercicio 1:** servicio `ClasesApi` con `crear()`; `guardar()` manda el POST, recarga el catálogo y regresa a `/clases`; muestra los mensajes del servidor en el 400 y deshabilita el botón mientras guarda.
- **Ejercicio 2:** sesión, interceptores (`conToken` y `alFallar`) registrados en `app.config.ts`, guardia `soloAdmin`, login y panel; las páginas son rutas hijas del panel, el formulario se carga con `loadComponent` y `App` solo tiene el `router-outlet`.
- **Ejercicio 3:** el `id` llega a la página como `input()`; ruta `/clases/:id/editar` con `loadComponent`; `ClasesApi` con `obtener()`, `actualizar()` y `eliminar()`; botón «Editar» en el panel lateral; `patchValue` al editar; la misma función manda POST o PATCH; eliminar con confirmación; guarda `canDeactivate` (`sinCambiosPendientes`).

## Ejercicio 1

**Si el formulario ya valida, ¿por qué también valida el servidor?**

Porque la validación del formulario es solo una comodidad para quien lo usa: avisa rápido, pero se puede saltar (con las herramientas del navegador, con `curl`, con Swagger o con otro programa que le mande peticiones a la API). El servidor es el único lugar donde las reglas se pueden hacer cumplir de verdad, así que nunca debe confiar en lo que le llega. Además hay reglas que solo el servidor puede comprobar. Por eso las dos validaciones se complementan: el formulario cuida la experiencia y el servidor cuida los datos.

**¿Por qué `httpResource` para leer y `HttpClient` para crear, editar y eliminar?**

`httpResource` es declarativo y reactivo: se ejecuta solo, se vuelve a ejecutar cuando cambian los signals de los que depende y expone `value`, `isLoading` y `error` como signals, que es justo lo que necesita una lectura (`GET`) que se pinta en pantalla. Crear, editar y eliminar son acciones con efectos que ocurren una vez por decisión de la persona (un clic): no deben dispararse solas ni repetirse, así que se hacen con `HttpClient`, llamándolas a mano y suscribiéndose para ver su resultado.

**¿Qué pasa si se olvida el `subscribe()`?**

No se manda la petición. El Observable que regresa `HttpClient` es «frío»: no hace nada hasta que alguien se suscribe. Sin `subscribe()`, el botón parece no hacer nada y en la pestaña Red no aparece ninguna petición.

## Ejercicio 2

**¿A qué pieza de React corresponden las rutas hijas (`children`), el interceptor y el guardia?**

- Rutas hijas (`children`) ↔ rutas anidadas de React Router: un layout con `<Outlet />` donde se pinta la página hija (aquí el `Panel`).
- Interceptor ↔ los interceptores de Axios (`interceptors.request` e `interceptors.response`) de la Práctica 16: una función que ve pasar todas las peticiones.
- Guardia ↔ el componente `<RutaProtegida>` de la Práctica 17, el que manda al login con `<Navigate>` si no hay sesión.

**¿Cuándo se ejecuta el guardia y por qué `salir()` tiene que navegar al login?**

El guardia (`canActivate`) se ejecuta solo cuando el router intenta entrar a una ruta, es decir, al navegar; no vigila la sesión todo el tiempo. Si `salir()` solo borrara la sesión, no habría ninguna navegación y la página se quedaría donde está, mostrando el panel sin sesión. Por eso `salir()` navega a `/login`: así la persona sale de verdad y, la próxima vez que intente entrar al panel, el guardia vuelve a revisar la sesión.

## Ejercicio 3

**¿Cómo decide un mismo formulario, con dos rutas, si manda POST o PATCH?**

Por el `id`. La ruta `/clases/:id/editar` le entrega el `id` de la URL como `input()` (gracias a `withComponentInputBinding`), y la ruta `/clases/nueva` no trae `id`. En `guardar()`: si hay `id`, se llama a `actualizar()` (PATCH); si no, a `crear()` (POST). Es una sola línea: `id ? api.actualizar(...) : api.crear(...)`.

**¿Por qué el estado del formulario no se puede observar con un `computed()`?**

Porque un formulario reactivo no está hecho con signals: su valor y su estado (`dirty`, `touched`, `valid`, `errors`) son propiedades de objetos normales que cambian por dentro. Un `computed()` solo se entera de cambios en los signals que lee, así que no se recalcularía cuando el formulario cambie. Para observar un formulario se usan sus propios eventos (`valueChanges` y `statusChanges`) o se lee su estado directamente en la plantilla o en el momento en que se necesita (como hace `puedeSalir()`).

**¿Qué diferencia hay entre `canActivate` y `canDeactivate`, y qué casos no cubre la guarda de salida?**

`canActivate` se pregunta al **entrar** a una ruta («¿puede entrar?»), por ejemplo el guardia `soloAdmin`. `canDeactivate` se pregunta al **salir** de la ruta actual («¿puede salir?») y recibe la instancia del componente, por eso puede consultar `formulario.puedeSalir()`.

La guarda de salida solo cubre las navegaciones que hace el router dentro de la aplicación. No cubre cerrar la pestaña o el navegador, recargar la página (F5), escribir otra dirección o salir a otro sitio, porque eso lo hace el navegador y el router no se entera.

## Evidencias

- `evidencias/01-mensajes-servidor.png`: mensajes del servidor con el formulario sin `Validators` de nombre y duración.
- `evidencias/02-post-401.png`: POST que responde 401 antes del login (sin token).
- `evidencias/03-login-miembro.png`: el login rechazando a la cuenta de miembro.
- `evidencias/04-post-201-authorization.png`: POST 201 con el encabezado `Authorization` en la pestaña Red.
- `evidencias/05-edicion-patch.png`: edición con su PATCH.
- `evidencias/06-delete-200.png`: DELETE con su 200.
- `evidencias/07-guarda-salida.png`: confirmación de la guarda de salida.
