# Práctica 26 — Mi credencial del gimnasio: Ionic, Capacitor y el APK

Credencial digital del socio (nombre, membresía y foto de la cámara) hecha con **Angular + Ionic + Capacitor**.
Se guarda en el dispositivo con `@capacitor/preferences` y se empaqueta como APK de Android.

## Cómo correrlo

```bash
npm install
ng serve                 # http://localhost:4200 (vista de celular en DevTools)
ng build                 # genera dist/credencial/browser
npx cap add android      # sólo la primera vez
npx cap sync             # cada vez que cambie el código (después de ng build)
npx cap open android     # Build → Generate App Bundles or APKs → Generate APKs
```

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk` (no se sube al repositorio).

## Estructura

- `src/app/servicios/almacen.ts`: servicio `Almacen` con `cargar()`, `guardar()` y `borrar()` sobre `Preferences` (llave `credencial`).
- `src/app/app.ts` / `app.html`: pantalla con Ionic, formulario reactivo y `Camera.takePhoto`.
- `capacitor.config.ts`: `appId` `mx.itson.credencial`, `webDir` `dist/credencial/browser`.

## Evidencias (carpeta `evidencias/`)

1. `01-credencial-navegador.png`: credencial con la foto de la webcam.
2. `02-error-nombre.png`: formulario con el error del nombre.
3. `03-local-storage.png`: DevTools › Application › Local Storage con la clave `CapacitorStorage.credencial`.
4. `04-assets-public.png`: carpeta `android/app/src/main/assets/public` con el `index.html`.
5. `05-build-successful.png`: Android Studio con `BUILD SUCCESSFUL`.
6. `06-telefono-menu.png`, `07-telefono-camara.png`, `08-telefono-credencial.png`: la app en el menú, la cámara y la credencial en el teléfono.

---

## Respuestas

### Ejercicio 1

**1. ¿Qué hace Ionic y qué hace Capacitor? ¿Por qué se necesitan los dos?**

**Ionic** es sólo la capa visual: una librería de componentes web (`ion-header`, `ion-button`, `ion-input`, `ion-select`…) con aspecto y comportamiento de app móvil. No sabe nada del teléfono ni genera aplicaciones instalables.

**Capacitor** es el puente con la plataforma nativa. Mete la web dentro de un proyecto nativo de Android (o iOS), donde corre en un WebView, y ofrece plugins (`@capacitor/camera`, `@capacitor/preferences`) que exponen funciones del teléfono como API de TypeScript.

Se necesitan los dos porque resuelven problemas distintos: sin Ionic la app se vería como una página web común, y sin Capacitor sería sólo una página web que no se puede instalar ni acceder a la cámara nativa ni al almacenamiento del teléfono. Angular pone la lógica, Ionic la apariencia y Capacitor el empaquetado y el acceso nativo.

**2. ¿Qué hace `Preferences.set` en el navegador y qué hace en Android?**

En el **navegador** guarda el par llave/valor en `localStorage`, con el prefijo `CapacitorStorage.`; por eso en DevTools › Application › Local Storage aparece `CapacitorStorage.credencial` con el JSON de la credencial. En **Android** el mismo código llama al plugin nativo, que guarda el valor en `SharedPreferences` (almacenamiento privado de la app en el teléfono, archivo `CapacitorStorage`). El código TypeScript es idéntico; Capacitor elige la implementación según la plataforma.

**3. ¿En qué se diferencia de la app de React Native (Práctica 25)?**

React Native renderiza **componentes nativos reales** (`View`, `Text`…) del sistema, y el JavaScript corre en su propio motor, comunicándose con la UI nativa. Esta app es **híbrida**: la interfaz es HTML/CSS/JS de Angular que se muestra dentro de un **WebView**, es decir, un navegador sin barra empaquetado en el APK. Por eso aquí se reutiliza una web de Angular casi sin cambios, mientras que en React Native la interfaz se escribe con componentes propios de RN. La app de RN tiende a sentirse más nativa y depende de Metro/Expo; la híbrida es más fácil de portar desde la web pero depende del rendimiento del WebView.

### Ejercicio 2

**4. ¿Qué hay en `android/app/src/main/assets/public/` y de dónde salió?**

Hay una **copia de la web compilada**: `index.html`, los `.js` (`main-*.js`, `chunk-*.js`), `styles-*.css`, `favicon.ico` y `avatar.svg`. Salió de `dist/credencial/browser`, la carpeta que genera `ng build` y que `capacitor.config.ts` declara como `webDir`. `npx cap add android` (y después `npx cap sync`) copian esa carpeta al proyecto de Android; el WebView de la app carga ese `index.html` desde dentro del APK.

Lo que generó Capacitor además:
- `android/app/src/main/assets/capacitor.config.json`: copia en JSON de `capacitor.config.ts` (`appId`, `appName`, `webDir`).
- `AndroidManifest.xml`: sólo pide el permiso `INTERNET`.

**5. ¿Por qué hay que correr `npx cap sync` después de cambiar el código?**

Porque el APK no lee `src/` ni `dist/`: lleva **su propia copia** de la web en `assets/public`. `ng build` actualiza `dist/`, pero esa copia sólo se refresca con `npx cap sync`, que además sincroniza los plugins y la configuración nativa. Si no se corre, el APK se genera con la versión vieja de la web.
