# Práctica 20 – El panel del gimnasio: signals, un servicio y el filtro

Proyecto Angular (Gimnasio-Admin). Para correrlo:

```bash
npm install
ng serve
```

Abrir `http://localhost:4200/`.

## Qué se hizo

- `servicios/catalogo.ts`: servicio `Catalogo` con `clases`, `categoria` y `seleccionada` como signals, y `visibles` y `minutosTotales` como `computed()`.
- `componentes/filtro-categoria`: cambia la categoría con `inject(Catalogo)`.
- `componentes/tarjeta-clase`: `output()` que avisa el clic e `input()` que la marca como activa.
- `app.html`: el tablero lee del servicio y muestra el detalle de la clase elegida en un panel lateral.
- `Catalogo.filtrar()` suelta la clase elegida cuando el filtro ya no la muestra.

## Ejercicio 1

**¿Qué diferencia hay entre un signal y un computed, y cuál se parece a useState y cuál a useMemo?**

Un `signal` guarda un valor que yo mismo cambio con `set()` o `update()`; es la fuente de datos. Un `computed` es un valor que se deriva de otros signals: es de solo lectura, no se le puede hacer `set()`, y Angular lo recalcula únicamente cuando cambia alguno de los signals que lee (guarda el resultado entre lecturas).

El `signal` se parece a `useState` (es el estado que se modifica) y el `computed` se parece a `useMemo` (un valor calculado que se recuerda). La diferencia es que `computed` no necesita arreglo de dependencias: Angular detecta solo qué signals se leyeron dentro de la función.

## Ejercicio 2

**¿Qué pasa si el filtro hace `new Catalogo()` en lugar de `inject(Catalogo)`?**

Se crea una instancia nueva y separada del servicio, en lugar de usar la única que Angular comparte. El filtro cambiaría la categoría de su propia copia, mientras que el tablero sigue leyendo la instancia original, así que la pantalla no cambia: los botones parecerían no hacer nada. Además, se pierde la idea de un servicio compartido (un solo estado para todos los componentes) y la inyección de dependencias, que es lo que permite que Angular decida cuántas instancias hay y de dónde vienen.

**Aviso NG8109 provocado**

Se quitaron los paréntesis a un signal dentro de la plantilla (`{{ catalogo.minutosTotales }}` en lugar de `{{ catalogo.minutosTotales() }}`) en `app.html`. El compilador avisa:

```
NG8109: minutosTotales is a function and should be invoked: minutosTotales()
```

Significa que se está pintando la función del signal en vez de su valor; hay que invocarlo con `()`. Captura en `evidencias/03-ng8109.png`. Después se restauraron los paréntesis.

## Evidencias

- `evidencias/01-filtro-cardio.png`: filtro en Cardio con su resumen.
- `evidencias/02-clase-detalle.png`: una clase elegida con su detalle.
- `evidencias/03-ng8109.png`: el aviso NG8109.
