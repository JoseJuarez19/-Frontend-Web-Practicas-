# Práctica 19 – El panel del gimnasio: el tablero en Angular

Panel de administración del gimnasio (`gimnasio-admin`) hecho con **Angular**: componentes standalone, un `input()`
y el flujo de control del template (`@if`, `@for`, `@empty`), con datos locales (todavía sin API).

## Cómo correrlo

```bash
npm install
ng serve          # http://localhost:4200
```

Requiere Node 22.22.3 o 24.15+ y Angular CLI 22. El proyecto se creó con:

```bash
ng new gimnasio-admin --routing=false --ssr=false --skip-tests --style=css
```

## Qué contiene

| Archivo | Para qué |
|---|---|
| `src/styles.css` | Estilos globales (código base) |
| `public/` | El logo y las 8 imágenes de las clases (código base) |
| `src/app/modelos/clase.ts` | Los tipos de la API (código base) |
| `src/app/datos/clases-locales.ts` | Las 8 clases locales (código base) |
| `src/app/app.ts` y `app.html` | Componente raíz: el resumen, los botones y el `@for` |
| `src/app/tarjeta-clase/` | Componente `tarjeta-clase`, generado con `ng generate component tarjeta-clase` |

## Cómo funciona

- **Resumen:** el catálogo es una señal (`signal`) y el total, los minutos a la semana y las clases de una hora o más
  son `computed()`: se recalculan solos cuando cambia el catálogo (al vaciarlo todo queda en 0).
- **Tarjeta:** recibe la clase con `input.required<Clase>()` y muestra imagen, nombre, descripción, categoría y duración.
  La etiqueta «Larga» sale sólo con `@if (clase().duracionMin >= 60)`.
- **Lista:** `@for (c of clases(); track c.id)` repite la tarjeta y `@empty` muestra «No hay clases en el catálogo.»
- **Botones:** «Vaciar catálogo» pone la señal en `[]` y «Restaurar catálogo» la regresa a las 8 clases locales.

---

## Preguntas

### Ejercicio 1

**¿Qué archivo de Angular hace el papel de `main.tsx`, de `App.tsx` y de `vite.config.ts`?**

| En React | En Angular | Qué hace |
|---|---|---|
| `main.tsx` | **`src/main.ts`** | Es el punto de entrada: llama a `bootstrapApplication(App, appConfig)`, que arranca la aplicación y la monta en la etiqueta `<app-root>` de `index.html`. |
| `App.tsx` | **`src/app/app.ts`** (con su `app.html`) | Es el componente raíz (`App`, selector `app-root`): lo primero que se pinta y de donde cuelga todo lo demás. |
| `vite.config.ts` | **`angular.json`** | Es la configuración del proyecto: cómo se compila (`build`), cómo se sirve (`serve`, puerto 4200), qué carpetas son estáticas (`public`) y qué hoja de estilos global se usa. |

(Además, `src/app/app.config.ts` guarda los *providers* globales de la aplicación, parecido a lo que en React se
pone alrededor de `<App />` en `main.tsx`, como `BrowserRouter`.)

### Ejercicio 2

**¿Por qué `clase()` lleva paréntesis?**

Porque `input.required<Clase>()` no regresa la clase directamente: regresa una **señal** (*signal*), que en Angular es
una **función** que guarda un valor. Para leer el valor hay que **llamarla**: `clase()`. Al llamarla, Angular además
anota que ese template depende de esa señal, así que cuando el padre le pasa otra clase, vuelve a pintar sólo lo que
cambió. Sin los paréntesis se tendría el objeto señal y no la clase, y el compilador marcaría un error al escribir
`clase.nombre` (no existe `nombre` en una señal).

**¿Para qué sirve `track`?**

`track` le dice a `@for` **cómo identificar a cada elemento** de la lista (aquí, `c.id`). Así, cuando la lista cambia
(se vacía, se restaura, se reordena), Angular reutiliza los elementos del DOM que siguen existiendo y sólo crea, mueve
o elimina los que de verdad cambiaron, en lugar de destruir y volver a crear todas las tarjetas. Es el equivalente
del `key` de React, y en `@for` es obligatorio.

**Errores provocados**

- **NG5002**: se quitó la llave de cierre `}` del bloque `@for` de `app.html`. El compilador de templates no puede leerlo
  y marca un error de sintaxis del template (*bloque sin cerrar*).
- **NG8001**: se quitó `TarjetaClase` de `imports` en `app.ts`. El template usa `<app-tarjeta-clase>`, pero el componente
  raíz no sabe que existe, y el compilador marca que **no es un elemento conocido**.

Capturas en la sección Evidencias.

---

## Evidencias

### Tablero con las 8 clases
![Tablero con 8 clases](evidencias/01-tablero-8-clases.png)

### Tablero vacío
![Tablero vacío](evidencias/02-tablero-vacio.png)

### Error NG5002
![NG5002](evidencias/03-error-NG5002.png)

### Error NG8001
![NG8001](evidencias/04-error-NG8001.png)
