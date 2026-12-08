# Práctica 18 – El gimnasio: lazy loading, el build y Zustand

Continuación de la Práctica 17. Las páginas se cargan **por ruta** con `React.lazy` y `Suspense`, se mide el
resultado con `npm run build`, las imágenes del catálogo se cargan de forma diferida y las inscripciones se
comparten entre varias páginas con un **store de Zustand**.

## Cómo correrlo

1. `gimnasio-backend` corriendo en `http://localhost:3000` (con el seeder; contraseña de las cuentas: `gimnasio2026`).
2. En esta carpeta:

```bash
npm install          # instala también zustand
npm run dev          # desarrollo en http://localhost:5173
npm run build        # genera dist/ y muestra los archivos con su tamaño
npm run preview      # sirve dist/ en http://localhost:5173 (cierra antes npm run dev: es el mismo puerto)
```

## Qué se agregó

| Archivo | Para qué |
|---|---|
| `src/App.tsx` | Cada página con `lazy(() => import(...))` |
| `src/componentes/Layout.tsx` | `<Suspense fallback={<Cargando />}>` alrededor del `<Outlet />` |
| `src/paginas/*.tsx` | Las páginas ahora son `export default` (lo que pide `React.lazy`) |
| `src/paginas/PaginaClases.tsx` | `loading="lazy"` en las imágenes del catálogo |
| `src/almacen/useInscripciones.ts` | El store de Zustand: `inscripciones`, `cargando`, `error`, `cargar()` y `vaciar()` |
| `src/sesion/SesionContext.tsx` | Un `useEffect` que llena el store al iniciar sesión y lo vacía al salir |
| `src/componentes/Encabezado.tsx` | Contador de inscripciones junto a «Mis inscripciones» |
| `src/paginas/PaginaClase.tsx` | Los horarios del store se marcan «✓ Inscrito»; al inscribirse se refresca el store |
| `src/paginas/PaginaMisInscripciones.tsx` | Lee del store en lugar de pedir sus datos |
| `package.json` | Dependencia `zustand` y `preview` fijo en el puerto 5173 |

## Cómo funciona

- **Lazy + Suspense:** `lazy(() => import('./paginas/X.tsx'))` hace que Vite genere un archivo aparte por página, que el
  navegador sólo descarga la primera vez que entras a esa ruta. Mientras baja, `Suspense` muestra «Cargando…» **dentro
  del layout**, así el encabezado y el pie no desaparecen. `Layout`, `RutaProtegida` y `NoEncontrado` no son lazy:
  se usan siempre o son diminutos.
- **Store:** el store vive fuera de React. El efecto del `SesionProvider` depende del correo de la sesión: cuando aparece,
  llama a `cargar()`; cuando desaparece (Salir o un 401), llama a `vaciar()`. También cubre recargar la página con la
  sesión guardada. `cargar()` descarta respuestas viejas (con un contador) para no llenar el store de alguien que ya salió.
- **Selectores:** `useInscripciones((e) => e.inscripciones.length)` hace que el encabezado sólo se repinte cuando cambia
  la cantidad, no con cualquier cambio del store.

---

## Ejercicio 1: partir por ruta y medir

Se compara el build **antes** (sin lazy, `practica17`) y **después** (con lazy, esta carpeta), con `npm run build` en cada una.
Nota: «después» incluye además Zustand y el store, que suman poco (~1 kB).

| Archivo | Antes (P17) | Después (P18) |
|---|---|---|
| `index.html` | _completar_ kB | _completar_ kB |
| `assets/index-….css` | _completar_ kB | _completar_ kB |
| `assets/index-….js` (el principal) | _completar_ kB | _completar_ kB |
| `assets/PaginaClases-….js` | — | _completar_ kB |
| `assets/PaginaClase-….js` | — | _completar_ kB |
| `assets/PaginaEntrar-….js` | — | _completar_ kB |
| `assets/PaginaRegistro-….js` | — | _completar_ kB |
| `assets/PaginaMisInscripciones-….js` | — | _completar_ kB |

> ⚠️ Completa la tabla con los números que imprime tu `npm run build` (la columna con tamaño, no la de gzip),
> y escribe aquí el ahorro: el `index-….js` pasó de **___ kB** a **___ kB**, es decir, **___ kB (___ %)** menos al entrar.

**¿Cuánto se ahorró y por qué el ahorro es pequeño en esta aplicación?**

Se ahorra lo que pesa el código de las páginas que la persona **no visita**: el archivo principal (`index-….js`) ya no
las trae, y cada página se baja hasta que se entra a su ruta. Pero el ahorro es **pequeño** porque (1) casi todo el
peso del archivo principal son las **librerías** (React, React DOM, React Router, Axios, Zustand), que se necesitan
desde la primera pantalla y no se pueden diferir; (2) el código propio de cada página es muy chico (formularios y
listas de unas decenas de líneas, unos pocos kB); y (3) cada chunk extra cuesta una petición adicional y su propia
cabecera. El *lazy loading* rinde cuando hay páginas **pesadas** o librerías grandes que sólo usa una ruta (gráficas,
editores, mapas); aquí no las hay.

La pestaña Red con `vite preview` en el puerto 5173 muestra que, al visitar una página por primera vez, aparece su archivo
`Pagina….js` (ver Evidencias). Las imágenes del catálogo llevan `loading="lazy"`: el navegador sólo baja las que están
cerca de la parte visible.

**¿Por qué falla la API si el preview corre en el puerto 4173?**

Por **CORS**. Un *origen* es protocolo + dominio + **puerto**: `http://localhost:4173` y `http://localhost:5173` son
orígenes distintos. El backend sólo autoriza el origen `http://localhost:5173` en su configuración de CORS
(`enableCors({ origin: ['http://localhost:5173', ...] })`). Desde el puerto 4173 el navegador manda la petición, pero la
respuesta no trae `Access-Control-Allow-Origin` para ese origen y el **navegador bloquea** que el JavaScript la lea; en la
consola aparece *«blocked by CORS policy»*. Por eso el preview se fija en el 5173 (`--port 5173 --strictPort`). La otra
solución sería agregar `http://localhost:4173` a la lista de orígenes del backend.

## Ejercicio 2: un store para las inscripciones

**¿Cuándo conviene un contexto y cuándo un store?**

Un **contexto** conviene para valores que cambian **poco** y que son del «ambiente» de un trozo de la app: la sesión, el
tema, el idioma. Sus límites: cuando el valor cambia, **todos** los componentes que lo consumen se vuelven a pintar (no
hay selectores), y sólo se puede usar dentro de un componente, bajo su proveedor.

Un **store** (Zustand) conviene para estado compartido que **cambia seguido** o que muchos componentes leen por
pedazos: listas, contadores, carrito, inscripciones. Con selectores, cada componente se repinta **sólo si cambia lo que
eligió**; no necesita proveedor y se puede leer o escribir fuera de los componentes (`getState()`).

En el gimnasio: la **sesión** sigue en un contexto (cambia sólo al entrar o salir) y las **inscripciones** están en un
store, porque las leen el encabezado (cantidad), el detalle de la clase (horarios inscritos) y Mis inscripciones (la
lista), y cambian cada vez que alguien se inscribe. En una app tan chica ambos funcionarían; la diferencia se nota a
medida que crece.

---

## Evidencias

### Build antes y después
![Build antes](evidencias/01-build-antes.png)
![Build después](evidencias/02-build-despues.png)

### Pestaña Red: una página bajando al visitarla
![Red con la página bajando](evidencias/03-red-pagina-bajando.png)

### Error de CORS en el puerto 4173
![CORS en 4173](evidencias/04-cors-4173.png)

### Contador del encabezado antes y después de inscribirse
![Contador antes](evidencias/05-contador-antes.png)
![Contador después](evidencias/06-contador-despues.png)
