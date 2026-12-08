# Práctica 11 — Componentes con TypeScript puro

**Alumno:** José Juárez  
**Materia:** Tópico de Aplicaciones Web · Unidad III  
**Proyecto:** `practica11` (Vite + plantilla `vanilla-ts`, sin ningún framework)

## Qué se construyó

Dos Web Components escritos sólo con TypeScript y lo que trae el navegador:

- **`<boton-app>`** (`src/boton-app.ts` + `src/boton-app.css`): botón reutilizable con Shadow DOM.
  - Recibe la variante (`primario`, `secundario`, `peligro`) y el estado deshabilitado por **atributos**, y el texto por un **hueco (`<slot>`)**.
  - Se usa en el encabezado como «Vaciar».
- **`<tarjeta-producto>`** (`src/tarjeta-producto.ts` + `src/tarjeta-producto.css`): tarjeta que usa por dentro al botón.
  - Recibe `producto-id`, `nombre`, `precio`, `imagen` y `existencia` por atributos.
  - Si la existencia es 0 muestra «Agotado» y deshabilita el botón.
  - Al presionar el botón emite el evento propio **`agregar`** con `{ id, nombre, precio }`.
- **`src/main.ts`**: crea una tarjeta por cada uno de los 12 productos y escucha el evento `agregar` **una sola vez** en la rejilla para actualizar el contador. «Vaciar» lo regresa a 0.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:5173
```

## Evidencias (`evidencias/`)

| Captura | Archivo |
|---|---|
| Botón «Vaciar» en su variante `secundario` | `evidencias/01-boton-secundario.png` |
| Botón en variante `danger` (rojo) | `evidencias/02-boton-danger.png` |
| Botón con `disabled` (gris) | `evidencias/03-boton-disabled.png` |
| Shadow root del `<boton-app>` en las herramientas del navegador | `evidencias/04-shadow-root.png` |
| Catálogo con las tarjetas agotadas (Licra y Chamarra) | `evidencias/05-catalogo-agotados.png` |
| Contador después de agregar productos (con la consola) | `evidencias/06-contador.png` |

## Ejercicio 1 · El botón reutilizable

### Cambiar la variante en el HTML sin tocar el TypeScript

Se cambió el atributo en `index.html`:

```html
<boton-app variante="secundario" id="vaciar">Vaciar</boton-app>
```

| Cambio en el HTML | Qué pasó (sin tocar el TypeScript) |
|---|---|
| `variante="secundario"` | Botón blanco con **borde azul** y texto azul. |
| `variante="danger"` | El botón se vuelve **rojo** con texto blanco (el componente traduce `danger` a la clase `peligro`). |
| Agregar `disabled` | El botón se pone **gris**, el cursor cambia a «no permitido» y **ya no responde al clic**. |

Esto pasa porque `variante` y `disabled`/`deshabilitado` están en `observedAttributes`: cuando uno cambia, el navegador llama a `attributeChangedCallback`, que vuelve a pintar el botón de adentro. El TypeScript no cambia; sólo cambia el dato de entrada.

### ¿Por qué el nombre de una etiqueta propia debe llevar guion?

Porque el estándar de HTML **reserva todos los nombres sin guion** para las etiquetas oficiales, actuales y futuras (`div`, `button`, `video`…). Un nombre con guion nunca será una etiqueta oficial, así que **no puede chocar** con una etiqueta que el navegador agregue mañana. Por eso `customElements.define('boton', …)` lanza un error (`SyntaxError`: «not a valid custom element name»), y `boton-app` sí es válido. Además, así el navegador distingue de inmediato una etiqueta propia de una desconocida.

## Ejercicio 2 · La tarjeta de producto

### Resultado

- Aparecen **12 tarjetas**, una por producto del archivo de datos.
- La **Licra de compresión** y la **Chamarra rompeviento** (existencia 0) dicen **«Agotado» en rojo** y su botón sale **gris y deshabilitado**.
- En un producto agotado el clic no hace nada: el contador no se mueve y no sale nada en la consola.

### El atributo llega como texto

Un atributo **siempre es un string**. `getAttribute('existencia')` devuelve `"0"`, y `"0"` en una condición es verdadero (un texto con contenido), así que no sirve para decidir si está agotado. Por eso se convierte con `Number(...)` antes de comparar (`existencia <= 0`). Lo mismo con `precio`, antes de darle formato de pesos. Del lado de `main.ts` también se hace lo contrario con `String(p.precio)` al escribirlos con `setAttribute`.

### Un solo listener para las 12 tarjetas

El evento `agregar` se declara con `bubbles: true`, así que **sube** por el árbol hasta la rejilla. Con un solo `rejilla.addEventListener('agregar', …)` se escuchan las 12 tarjetas (delegación de eventos): no hace falta un listener por tarjeta, y las tarjetas que se agreguen después también quedan cubiertas.

### ¿Qué pasa si el evento no puede salir del árbol de sombra (sin `composed: true`)?

Se probó quitando `composed: true` al evento de la tarjeta:

- El evento **se queda atrapado dentro del Shadow DOM** de la tarjeta; no cruza hacia la página.
- La rejilla nunca lo recibe, así que **el contador no se mueve** y la consola queda vacía.
- **No sale ningún error**: `dispatchEvent` no falla cuando nadie escucha, así que el problema es silencioso.

Con `composed: true` el evento sí cruza la frontera del Shadow DOM, llega a la rejilla y el contador sube. Se dejó `composed: true` (como pide la práctica).

## Contrato de los componentes (resumen)

| Parte | `<boton-app>` | `<tarjeta-producto>` |
|---|---|---|
| **Lo que recibe** | atributos `variante`, `deshabilitado` y el texto por `<slot>` | atributos `producto-id`, `nombre`, `precio`, `imagen`, `existencia` |
| **Lo que avisa hacia afuera** | el clic del botón | el evento `agregar` con `{ id, nombre, precio }` |
| **Lo que nadie más puede tocar** | su árbol de sombra y su CSS | su árbol de sombra y su CSS |
