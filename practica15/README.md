# Práctica 15 – El gimnasio: rutas y layout

Frontend del gimnasio con **React Router**: un mapa de rutas con un layout compartido, el catálogo de
clases con sus imágenes y el detalle de cada clase con sus horarios.

## Cómo correrlo

1. Tener corriendo `gimnasio-backend` en `http://localhost:3000` (MySQL 8, migración y seeder cargados).
2. En esta carpeta:

```bash
npm install
npm run dev        # http://localhost:5173 (el backend sólo permite CORS desde ese puerto)
```

Requiere Node 20.19 o superior.

## Mapa de rutas

| URL | Qué muestra |
|---|---|
| `/` | Redirige a `/clases` (`<Navigate replace>`) |
| `/clases` | `PaginaClases`: catálogo, una tarjeta por clase |
| `/clases/:id` | `PaginaClase`: la clase con sus horarios (hija de `clases`) |
| cualquier otra | `NoEncontrado` (404), dentro del layout |

Todas cuelgan de la ruta de layout (`<Layout />`), que pinta `Encabezado`, un `<Outlet />` y `PiePagina`.

> `/entrar` y `/mis-inscripciones` todavía no tienen página (son de las Prácticas 16 y 17), así que por ahora
> caen en el 404. El botón «Inscribirme» ya navega a `/entrar` con `useNavigate`.

## Estructura

```
src/
├── main.tsx                 BrowserRouter envolviendo la app
├── App.tsx                  Routes / Route
├── paginas/                 PaginaClases, PaginaClase
├── hooks/                   useClases, useClase (el id va en las dependencias)
├── componentes/             Layout, Encabezado, PiePagina, Cargando, MensajeError, NoEncontrado
├── servicios/               api.ts, gimnasio.ts
└── tipos.ts, index.css
evidencias/                  capturas de pantalla
```

---

## Preguntas

### Ejercicio 1

**¿Por qué el 404 sí tiene encabezado y pie?**

Porque la ruta `path="*"` está **anidada dentro de la ruta de layout**. `<Layout>` es el que dibuja el
`<Encabezado>` y el `<PiePagina>`, y en medio lleva un `<Outlet />`, que es el hueco donde React Router pinta
la ruta hija que coincide con la URL. Cuando ninguna ruta coincide, la que coincide es `*`, y como es hija del
layout, `<NoEncontrado>` se pinta en ese `Outlet`, con el marco alrededor. Si la ruta `*` estuviera
**fuera** de `<Route element={<Layout />}>`, el 404 saldría solo, sin encabezado ni pie.

**¿Qué cambia en la pestaña Red si usas `<a href>` en lugar de `Link`?**

- Con **`<a href>`** el navegador hace una **navegación completa**: la primera fila de la pestaña Red es una
  petición de tipo *document* (`/clases/1`, que Vite responde con el `index.html`), y después vuelve a descargar
  todo: el JavaScript (`main.tsx` y sus módulos), el CSS, el logo, y otra vez las peticiones a la API y a las imágenes.
  La página parpadea, se destruye y se vuelve a crear toda la aplicación de React, y se pierde cualquier estado.
- Con **`Link`** no hay petición *document* ni se vuelven a descargar scripts ni estilos. React Router cambia la URL
  con la History API (`pushState`) y React sólo repinta el `Outlet`. En la pestaña Red aparece únicamente la petición
  `fetch/XHR` a la API (`GET /clases/1`) y las imágenes que hagan falta. El encabezado y el pie ni se vuelven a montar.

Capturas: `evidencias/05-red-con-link.png` y `evidencias/06-red-con-a-href.png`
(con *Preserve log* activado y la pestaña Red limpia antes de hacer clic).

### Ejercicio 2

**¿En qué tipo de dato llega el id de la URL y qué pasa si no lo conviertes?**

Llega como **`string`** (o `undefined` si la ruta no tuviera el parámetro), porque todo lo que viene en una URL es
texto: `useParams()` devuelve `{ id: "2" }`, no `{ id: 2 }`. Si no se convierte:

- TypeScript marca error al pasárselo a `traerClase(id: number)`.
- Si se fuerza el tipo, la petición funcionaría de casualidad (`/clases/${id}` es texto de todos modos), pero cualquier
  comparación con números fallaría (`"2" === 2` es `false`) y se dejaría pasar un valor inválido como `"abc"`, que el
  backend rechaza con un 400.

Por eso se convierte con `Number(id)` y se valida con `Number.isInteger(...)`: si no es un entero, se muestra el 404.

**¿Qué pasa al ir de `/clases/1` a `/clases/2` si el id no está en las dependencias del efecto?**

React Router usa la **misma ruta** (`:id`) para las dos URL, así que **no desmonta** `PaginaClase`: solo cambia el
valor de `id`. Un efecto con `[]` (o sin el id) solo se ejecuta al montar, por lo que **no se vuelve a ejecutar**: la
URL dice `/clases/2`, pero la pantalla sigue mostrando la clase 1 (datos viejos). Con `[id, intento]` en las
dependencias, al cambiar el id React ejecuta la limpieza del efecto anterior (`vigente = false`, así una respuesta
tardía de la clase 1 no pisa a la 2), vuelve a poner «Cargando…» y pide la clase nueva.
