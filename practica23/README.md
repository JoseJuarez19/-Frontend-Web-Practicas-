# Práctica 23 – El panel del gimnasio: el buscador con RxJS

Proyecto Angular (Gimnasio-Admin). Para correrlo, con `gimnasio-backend` en el puerto 3000 con `npm run start:dev`:

```bash
npm install
ng serve
```

Abrir `http://localhost:4200/` y entrar con `admin@itson.mx` / `gimnasio2026`.

## Qué se hizo

- **Ejercicio 1:** `ClasesApi.listar(q)` manda `GET /clases?q=...`; en `Catalogo`, el `httpResource` se reemplazó por un `BehaviorSubject` con `switchMap`, `catchError` y `startWith`, convertido en signal con `toSignal`; `recargar()` se conservó para borrar y guardar.
- **Ejercicio 2:** caja de búsqueda con un `FormControl` en `lista-clases`, con `debounceTime`, `distinctUntilChanged` y `takeUntilDestroyed` antes de buscar; mensaje cuando ninguna clase coincide; con `RETARDO_MS` en el backend se observan en la pestaña Red las peticiones canceladas.

## Ejercicio 1

**¿Qué diferencia hay entre un signal y un Observable?**

Un signal guarda un valor que siempre existe y se lee de forma síncrona (`valor()`); la plantilla se actualiza sola cuando cambia, y no hay que suscribirse ni cancelar nada. Sirve para el *estado* que se pinta en pantalla.

Un Observable es un flujo de valores a lo largo del tiempo (ninguno, uno o muchos) que puede terminar o fallar. Es «frío»: no hace nada hasta que alguien se suscribe, no tiene un «valor actual» que se pueda leer en cualquier momento y permite combinar eventos con operadores (`debounceTime`, `switchMap`, `catchError`…). Por eso sirve para *eventos y peticiones* con tiempos. En la práctica se complementan: el Observable hace el trabajo y `toSignal` lo convierte en un signal para que la plantilla lo lea.

## Ejercicio 2

**¿Qué problema evita `switchMap` y qué pasaría con `mergeMap`?**

`switchMap` cancela la petición anterior en cuanto llega una búsqueda nueva, así que solo cuenta la última. Esto evita una condición de carrera: una petición vieja y lenta (por ejemplo la de «yo») puede terminar después de la nueva («yoga») y pisarla, y en pantalla se verían resultados que no corresponden a lo que está escrito.

Con `mergeMap` no se cancela nada: todas las peticiones siguen vivas en paralelo y cada respuesta se muestra cuando llega, en cualquier orden. La última en llegar gana, aunque no sea la última que se escribió, y además se gastan peticiones que ya no sirven.

**¿Qué pasa si se quita `catchError` y la API se apaga?**

El error de la petición viaja por el Observable sin que nadie lo atrape. El Observable termina con error y `toSignal` vuelve a lanzar ese error cada vez que se lee el signal, lo que rompe la pantalla (el catálogo deja de pintarse y aparecen errores en la consola). Y como el Observable ya terminó, la búsqueda no se recupera aunque la API vuelva a encenderse. Con `catchError` dentro del `switchMap`, el error se convierte en un resultado con el mensaje (`{ error: ... }`), el tubo principal sigue vivo y la persona puede volver a buscar.

## Evidencias

- `evidencias/01-busqueda-una-peticion.png`: búsqueda con una sola petición en la pestaña Red.
- `evidencias/02-peticiones-canceladas.png`: peticiones canceladas, con `RETARDO_MS` en el backend.
- `evidencias/03-sin-resultados.png`: mensaje cuando ninguna clase coincide.
- `evidencias/04-ng0203.png`: el error NG0203 en la consola.
