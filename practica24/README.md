# Práctica 24 – El gimnasio instalable: PWA

App de React del gimnasio convertida en PWA con `vite-plugin-pwa`. Para correrla, con `gimnasio-backend` en el puerto 3000 con `npm run start:dev`:

```bash
npm install
npm run build
npm run preview
```

Abrir `http://localhost:4173/` en Chrome o Edge. El service worker solo existe en la versión compilada (`build` + `preview`), no en `npm run dev`.

## Qué se hizo

- **Ejercicio 1:** manifiesto con `VitePWA` (nombre, colores e íconos), caché con `NetworkFirst` para las clases y `CacheFirst` para las imágenes, revisión de `dist/`, prueba con `npm run preview`, instalación en la PC y botón «Instalar app» con el hook `useInstalar` (evento `beforeinstallprompt`).
- **Ejercicio 2:** hook `useEnLinea` con el aviso «Sin conexión» cuando no hay red, botón **Compartir** (hoja nativa si existe `navigator.share`; si no, copia el enlace) y vibración al inscribirse a una clase.

## Ejercicio 1

**¿Cuáles son los tres requisitos de una PWA y qué hace cada uno?**

1. **HTTPS (o `localhost`):** un contexto seguro. Los navegadores solo permiten registrar service workers y usar varias APIs del dispositivo en páginas seguras, para que nadie pueda interceptar o alterar lo que se guarda en el dispositivo.
2. **Manifiesto web (`manifest.webmanifest`):** un JSON que describe la app: nombre, `start_url`, modo de pantalla (`standalone`), colores e íconos. Es lo que permite al navegador ofrecer la instalación y dibujar el ícono y la ventana propios.
3. **Service worker:** un script que corre aparte de la página y se coloca entre la app y la red. Guarda archivos y respuestas en caché y decide si responder desde la red o desde la copia guardada; por eso la app puede abrir sin internet.

**¿Qué archivos generó `vite-plugin-pwa` en `dist/` y para qué sirve cada uno?**

- `manifest.webmanifest`: el manifiesto con el nombre, los colores y los íconos de la app.
- `sw.js`: el service worker, con la lista de archivos que se guardan de entrada (precaché) y las reglas de caché para la API y las imágenes.
- `workbox-*.js`: la librería Workbox que `sw.js` usa para implementar esas estrategias de caché.
- `registerSW.js`: un script pequeño que se carga en la página y registra el service worker en el navegador.

**¿Por qué las clases usan `NetworkFirst` y las imágenes `CacheFirst`?**

Las clases son datos que cambian (cupos, clases nuevas, ediciones), así que primero se intenta la red para mostrar lo más actual, y solo si falla o tarda demasiado (4 segundos) se usa la última copia guardada; así la app sigue funcionando sin conexión. Las imágenes casi nunca cambian y pesan más: con `CacheFirst` se sirven de inmediato desde la caché y solo se piden a la red si todavía no están guardadas, lo que ahorra datos y hace la app más rápida.

**¿Qué diferencia hay entre una PWA y una aplicación híbrida?**

Una PWA es una página web (HTML, CSS y JavaScript) que el navegador instala directamente desde la dirección, sin tienda de aplicaciones, y solo usa las APIs que el navegador ofrece (compartir, vibrar, notificaciones…). Se actualiza al publicar una versión nueva en el servidor y es un solo código para todas las plataformas.

Una aplicación híbrida (por ejemplo con Capacitor o Cordova) es también una app web, pero empaquetada dentro de un contenedor nativo (un WebView) que se compila para cada plataforma y se distribuye por la App Store o Google Play. A cambio de pasar por esa revisión y ese empaquetado, puede acceder a más funciones nativas del teléfono mediante plugins.

## Ejercicio 2

**¿Por qué en `npm run dev` no hay service worker?**

Porque `vite-plugin-pwa` genera el service worker y el manifiesto durante la compilación (`npm run build`), que es cuando conoce la lista final de archivos (con su nombre con hash) para guardarlos en el precaché. `npm run dev` no compila nada: sirve los módulos al vuelo con recarga en caliente, y un service worker guardando archivos en ese modo mostraría versiones viejas mientras se desarrolla. Por eso la PWA se prueba con `npm run build` y `npm run preview`.

## Evidencias

- `evidencias/01-manifest.png`: el Manifest en DevTools, sin advertencias.
- `evidencias/02-service-worker.png`: el service worker activo.
- `evidencias/03-boton-instalar.png`: el botón «Instalar app».
- `evidencias/04-app-instalada.png`: la app instalada.
- `evidencias/05-offline-aviso.png`: modo Offline con el aviso «Sin conexión».
- `evidencias/06-compartir.png`: el botón Compartir funcionando.
