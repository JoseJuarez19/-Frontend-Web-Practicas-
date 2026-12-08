# Práctica 1 — Descubriendo TypeScript

**Alumno:** José Juárez  
**Materia:** Tópico de Aplicaciones Web · Unidad I  
**Proyecto:** `multas` (Node.js + TypeScript, todo desde la terminal)

## Cómo correrlo

```bash
npm install
npx tsc --noEmit     # REVISA los tipos (no genera archivos)
node multas.ts       # EJECUTA el programa (Node 22.18 o superior)
```

Salida esperada del archivo final:

```
Recibo: KARLA · ejemplar 14 · vencido · multa $400
400
```

## Evidencias (`evidencias/`)

| Qué muestra | Archivo |
|---|---|
| Resultado del Paso 2 (`node multas.js` imprime `35050`) | `evidencias/01-paso2-resultado.png` |
| Error del compilador (`npx tsc --noEmit`, Paso 3) | `evidencias/02-error-compilador.png` |
| El archivo corriendo con ese error (`node multas.ts`, Paso 3) | `evidencias/03-corre-con-error.png` |
| Recibo final (Paso 5) | `evidencias/04-recibo-final.png` |

---

## Paso 1 · Crear el proyecto

```bash
mkdir multas
cd multas
npm init -y
npm i -D typescript@~6.0.3
npx tsc --init
```

Además se creó `.gitignore` con `node_modules`, para que la carpeta de dependencias nunca se suba a GitHub.

## Paso 2 · El error de JavaScript

**Lo que se esperaba imprimir:** `400` (350 de multa + 50 de cargo fijo).  
**Lo que imprimió:** `35050`.

La multa llega como texto (`'350'`), así que el signo `+` **une** los valores en lugar de sumarlos: `'350' + 50` da `'35050'`.

**1.- ¿Hubo algún error, alguna advertencia o algo en la consola que avisara?**

**No.** El programa terminó normalmente (código de salida 0) y no salió ningún error ni advertencia. JavaScript es de tipos dinámicos: no sabe ni le importa que `multa` debía ser un número, y el operador `+` es válido tanto para sumar números como para unir textos, así que hace lo segundo sin quejarse. Es el peor tipo de falla: **el programa «funciona» y da un resultado equivocado**, y el error sólo se descubre si alguien revisa el dato a mano.

## Paso 3 · Anotar el tipo

Se renombró el archivo a `multas.ts`, se declaró la interfaz `Prestamo` (con `multa` y `ejemplar` de tipo número) y se anotó la función.

**Error que marca el compilador** (`npx tsc --noEmit`):

```
multas.ts(11,30): error TS2322: Type 'string' is not assignable to type 'number'.
```

Con ese error todavía puesto, `node multas.ts` **sí corre** e imprime `35050`.

**Pregunta: si el archivo tiene un error de tipos, ¿por qué node lo ejecuta? ¿Cuál comando revisa y cuál ejecuta?**

Porque **los tipos desaparecen cuando el programa se ejecuta**. Node sólo **borra las anotaciones** (`: number`, `interface`…) y corre el JavaScript que queda; **no revisa** si los tipos cuadran. Los tipos existen sólo mientras se escribe y se compila.

- `npx tsc --noEmit` → **revisa** los tipos (el compilador) y no genera archivos.
- `node multas.ts` → **ejecuta** el programa (no revisa nada).

## Paso 4 · Declarar variables

Se escribieron estas líneas de prueba (ya fueron borradas, como pedía la práctica):

```ts
const limite = 100;
limite = 200;                  // error

let contador = 5;
contador = 6;                  // bien
contador = 'siete';            // error

const config = { modo: 'ligero' };
config.modo = 'pesado';        // bien
config = { modo: 'rapido' };   // error
```

Errores del compilador:

```
multas.ts(17,1): error TS2588: Cannot assign to 'limite' because it is a constant.
multas.ts(21,1): error TS2322: Type 'string' is not assignable to type 'number'.
multas.ts(25,1): error TS2588: Cannot assign to 'config' because it is a constant.
```

**De las dos líneas que usan `const`, ¿por qué sólo una falla?**

`const` impide **reasignar la variable** (hacer que apunte a otra cosa), pero **no congela el contenido** de un objeto. `config.modo = 'pesado'` sólo **cambia una propiedad** del mismo objeto: la variable `config` sigue apuntando al mismo objeto, así que es válido. En cambio `config = { modo: 'rapido' }` intenta que `config` apunte a **otro objeto**, y eso `const` lo prohíbe (TS2588).

**Al asignarle un texto a la variable con `let`, nadie escribió que fuera un número. ¿De dónde salió ese tipo?**

De la **inferencia de tipos**: al declarar `let contador = 5`, TypeScript ve que el valor inicial es un número y **deduce** que `contador` es de tipo `number`. Cuando después se le asigna `'siete'`, ese texto ya no encaja con el tipo deducido y marca el error (TS2322).

## Paso 5 · Modelar el préstamo

- La multa se corrigió a número: `multa: 350`.
- Se declaró el tipo `Estado = 'activo' | 'devuelto' | 'vencido'` y se agregó a la interfaz.
- Se agregó `socio?: string` (propiedad opcional).
- Se escribió `armarRecibo()`, que resuelve el caso en que el socio no venga con `prestamo.socio ?? 'Socio sin registrar'`.

**Estado en mayúsculas** (`estado: 'VENCIDO'`) → el compilador lo rechaza:

```
multas.ts(21,56): error TS2820: Type '"VENCIDO"' is not assignable to type 'Estado'. Did you mean '"vencido"'?
```

**Sin resolver el caso del socio opcional** (`const nombre = prestamo.socio;` y luego `nombre.toUpperCase()`) el modo estricto no deja usarlo:

```
multas.ts(18,21): error TS18048: 'nombre' is possibly 'undefined'.
```

Eso es lo que hace el **modo estricto** (`"strict": true` en `tsconfig.json`): obliga a decidir qué pasa cuando un dato puede no venir, en lugar de dejar que truene en tiempo de ejecución con «Cannot read properties of undefined».

Con todo resuelto, `npx tsc --noEmit` no marca errores y el programa imprime:

```
Recibo: KARLA · ejemplar 14 · vencido · multa $400
400
```

## Paso 6 · Tres errores distintos

Se agregó **una línea a la vez** al final de `multas.ts` (línea 25), se copió el mensaje exacto y se quitó la línea.

### Error 1 · Argumento del tipo equivocado

```ts
calcularMulta('350');
```

```
multas.ts(25,15): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Prestamo'.
```

- **Esperaba:** un objeto de tipo `Prestamo` como parámetro.
- **Recibió:** un texto (`'350'`).
- **Línea:** 25, columna 15.

### Error 2 · Propiedad que no existe

```ts
prestamo.devuelto = true;
```

```
multas.ts(25,10): error TS2339: Property 'devuelto' does not exist on type 'Prestamo'.
```

- **Esperaba:** una propiedad declarada en la interfaz `Prestamo` (`multa`, `ejemplar`, `estado` o `socio`).
- **Recibió:** `devuelto`, que no existe en `Prestamo` (el estado va en `estado`).
- **Línea:** 25, columna 10.

### Error 3 · Cantidad de argumentos incorrecta

```ts
calcularMulta(prestamo, 10);
```

```
multas.ts(25,25): error TS2554: Expected 1 arguments, but got 2.
```

- **Esperaba:** exactamente **1 argumento** (el préstamo).
- **Recibió:** **2 argumentos** (el préstamo y un `10` de sobra).
- **Línea:** 25, columna 25.
