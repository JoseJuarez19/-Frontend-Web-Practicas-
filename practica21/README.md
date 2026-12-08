# Práctica 21 – El panel del gimnasio: rutas, la API y eliminar

Proyecto Angular (Gimnasio-Admin). Para correrlo, con `gimnasio-backend` (Unidad IV) encendido en el puerto 3000:

```bash
npm install
ng serve
```

Abrir `http://localhost:4200/`.

## Qué se hizo

- **Ejercicio 1:** páginas `lista-clases`, `horarios` y `miembros`; rutas en `app.routes.ts` (con redirección de la ruta vacía a `/clases` y comodín al final); `provideRouter` en `app.config.ts`; barra con `router-outlet`, `routerLink` y `routerLinkActive`; el tablero de la Práctica 20 vive en `lista-clases`.
- **Ejercicio 2:** página `formulario-clase` en `/clases/nueva`, botón «+ Nueva clase», formulario con `FormBuilder` y `Validators`, mensajes solo cuando el campo fue tocado, validador propio `multiploDe(5)` y aviso con el objeto listo para mandar (sin petición).
- **Ejercicio 3:** `HttpClient` registrado en `app.config.ts`; el servicio `Catalogo` lee `GET /clases` con `httpResource`; estados de cargando y error con `mensajeDeApi`; las imágenes salen de la API y se borró la carpeta de datos locales.

## Ejercicio 1

**¿Qué pieza de React Router corresponde a `router-outlet`, a `routerLink` y a `routerLinkActive`?**

- `router-outlet` ↔ `<Outlet />`: el lugar donde se pinta la página de la ruta actual.
- `routerLink` ↔ `<Link to="...">`: el enlace que navega sin recargar la página.
- `routerLinkActive` ↔ `<NavLink>`: el enlace que sabe si es el de la ruta actual y por eso recibe una clase (aquí `barra__enlace--activo`).

**¿Por qué la ruta comodín (`**`) va al final y la ruta vacía necesita `pathMatch: 'full'`?**

El router recorre las rutas en orden y se queda con la primera que coincide. La comodín `**` coincide con cualquier URL, así que si estuviera antes se tragaría las demás y nunca se llegaría a `/horarios` ni a `/miembros`; por eso va al final, como último recurso.

La ruta vacía `''` es prefijo de todas las URL: con el `pathMatch: 'prefix'` que Angular usa por defecto, `/horarios` también empezaría con `''` y lo redirigiría a `/clases`. Con `pathMatch: 'full'` solo coincide cuando la URL completa está vacía, que es lo que queremos.

## Ejercicio 2

**¿Dónde vive el valor de un campo en un formulario reactivo y en qué se diferencia del `useState` de React?**

Vive en un `FormControl`, dentro del `FormGroup` que arma `FormBuilder`; se lee con `form.value` o `form.getRawValue()`. El `FormControl` guarda además el estado del campo: si fue tocado (`touched`), si cambió (`dirty`) y sus errores.

En React, con `useState`, el valor es un estado del componente: se guarda en una variable, se actualiza en cada `onChange` y se vuelve a pasar al input (input controlado), y para saber si es válido o fue tocado hay que escribir esa lógica aparte. En Angular el formulario es un objeto propio que ya trae valor, validación y estado juntos, y el input solo se enlaza a él con `formControlName`.

**¿Qué regresa un validador propio cuando el valor es válido y cuando no, y cómo se relaciona con `hasError`?**

Cuando el valor es válido regresa `null`. Cuando no lo es, regresa un objeto de errores, en este caso `{ multiploDe: { n, valor } }`. Ese objeto queda en los errores del control, y `hasError('multiploDe')` pregunta si existe esa clave: la plantilla usa `hasError` para decidir si muestra el mensaje.

## Ejercicio 3

**¿Qué cambió en el servicio del catálogo y por qué ningún componente se enteró?**

Cambió solo de dónde salen las clases: antes eran un `signal` con datos locales y ahora son un `httpResource` contra `GET /clases`, del que se saca la lista con un `computed` (más `cargando` y `error`). Lo que el servicio ofrece a los componentes siguió igual: `visibles()`, `minutosTotales()`, `categoria`, `seleccionada`, `filtrar()` y `seleccionar()`. Como los componentes solo usan esas piezas y nunca supieron de dónde venían las clases, no hubo que cambiarlos.

**¿Por qué no hizo falta iniciar sesión para leer el catálogo?**

Porque en la API la ruta `GET /clases` está marcada con `@Publico()`, que le dice al guardia global de JWT que la deje pasar sin token. Solo las escrituras (`POST`, `PATCH` y `DELETE`) piden sesión de administrador.

## Evidencias

- `evidencias/01-horarios-activo.png`: página Horarios con su enlace activo.
- `evidencias/02-formulario-vacio.png`: formulario vacío con los mensajes en rojo.
- `evidencias/03-validador-47.png`: mensaje del validador propio con 47 minutos.
- `evidencias/04-objeto-listo.png`: aviso con el objeto listo para mandar.
- `evidencias/05-catalogo-red.png`: catálogo con la pestaña Red mostrando `GET /clases`.
