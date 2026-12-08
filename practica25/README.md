# Práctica 25 — El gimnasio de bolsillo: React Native y el APK

 Duración: 1 hora · Sesión 25 · Unidad V

## Objetivo

Hacer una app de Android con **React Native (Expo)** que muestre el catálogo del gimnasio, diga **a
cuántos km estás del gimnasio** con el **GPS** del teléfono, y generar su **APK**.

El código **lo pegas** de este README: lo importante hoy es entender **cómo funciona React Native**
y **qué genera Expo** para Android. Sólo una pieza la escribes tú: la tarjeta (Paso 1).

---

## Cómo funciona React Native por dentro

React Native **no** es una página web dentro de una app. Tu código de React corre en un motor de
JavaScript dentro del teléfono (**Hermes**), y cada `<View>` o `<Text>` se convierte en una
**vista nativa** de Android (la misma que usaría una app hecha en Kotlin).

```
  Tu código de React (App.tsx)
        │  los mismos hooks, estado y props de siempre
        ▼
  Motor de JavaScript (Hermes), dentro de la app
        │  <View> <Text> <Image> <Pressable>
        ▼
  Vistas NATIVAS de Android            Módulos nativos: GPS, vibración, cámara…
```

| Tecnología | Qué es | Para qué la usamos |
|---|---|---|
| **React Native** | React para apps de teléfono: mismos componentes, hooks y estado, pero dibuja **vistas nativas**, no HTML | La pantalla de la app |
| **Expo** | Herramientas sobre React Native: crea el proyecto, lo corre en tu celular con un QR, trae módulos listos y genera el proyecto de Android | Programar, probar y preparar el APK |
| **Expo Go** | La app de la Play Store que abre tu proyecto en el celular mientras programas | Ver los cambios al instante |
| **Módulos de Expo** | Paquetes que hablan con el hardware: `expo-location` (GPS), `expo-haptics` (vibración) | La función nativa de hoy |
| **Gradle** | La herramienta de Android que compila el proyecto y produce el APK | El último paso |

**Lo que no dibuja pantalla se reusa tal cual.** `tipos.ts`, `servicios/gimnasio.ts` y
`hooks/useClases.ts` son **los mismos** de la app de React. Sólo `api.ts` cambió: en el celular,
`localhost` es **el celular**, así que la API se busca con la IP de tu computadora.

## React Native en una tabla

| Web | React Native | Ojo con |
|---|---|---|
| `<div>` | `<View>` | No hay `<span>`, `<p>`, `<h1>` |
| texto suelto, `<p>`, `<h1>` | `<Text>` | **Todo** texto va dentro de `<Text>`, o truena |
| `<img src>` | `<Image source={{ uri }}>` | Sin `width` y `height`, no se ve |
| `onClick` | `onPress`, en un `<Pressable>` | No hay «click»: hay «press» |
| `className` + CSS | `style={estilos.x}` con `StyleSheet.create` | No hay cascada; `flex` es **columna** por omisión |
| `array.map()` | `<FlatList>` | No hay *scroll* automático |

---

## Qué trae esta carpeta

Un proyecto de Expo ya creado y configurado:

- `app.json` con el nombre, los íconos, el permiso de ubicación y el permiso para usar una API
  `http://` (`usesCleartextTraffic`).
- `src/tipos.ts`, `src/servicios/gimnasio.ts` y `src/hooks/useClases.ts`: los de React, sin cambios.
- `src/servicios/api.ts`: igual que en React, pero lee la URL de `EXPO_PUBLIC_API_URL`.
- `App.tsx`: una pantalla con el encabezado. Aquí vas a trabajar.

## Antes de empezar

- `gimnasio-backend` corriendo en el puerto 3000.
- **Expo Go** instalado en tu celular Android, en la **misma red Wi‑Fi** que tu computadora.
- La carpeta en una ruta corta, por ejemplo `C:\dev\gimnasio-movil` (Windows tiene un límite de 260
  caracteres en las rutas y la compilación de Android lo rebasa fácil).

```bash
npm install                  # baja React Native, Expo y los módulos (GPS, vibración)
copy .env.ejemplo .env       # el archivo con la URL de la API
```

En `.env` pon **la IP de tu computadora** (`ipconfig` → Dirección IPv4):

```
EXPO_PUBLIC_API_URL=http://192.168.1.50:3000
```

```bash
git init                     # repositorio nuevo: Gimnasio-Movil
git checkout -b practica-25  # rama de hoy
npx expo start               # levanta el servidor de Expo y enseña el QR
```

Escanea el QR con Expo Go: debe salir el encabezado «Gimnasio Titanes».

> Antes de seguir, abre `http://TU-IP:3000/clases` en el navegador del celular. Si no abre, el
> problema es la red o el firewall, no la app.

---

## Paso 1 · La tarjeta de una clase — **el JSX lo escribes tú**

Crea `src/componentes/TarjetaClase.tsx`. Pega esto (los imports, las props y los estilos):

```tsx
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics'; // el motor de vibración del teléfono
import { urlImagen } from '../servicios/api.ts';
import type { Clase } from '../tipos.ts';

interface Props {
  clase: Clase; // la clase que se dibuja
  abierta: boolean; // si se ve la descripción
  onPress: () => void; // qué hacer al tocarla (lo decide App)
}

export function TarjetaClase({ clase, abierta, onPress }: Props) {
  function tocar() {
    Haptics.selectionAsync(); // vibración cortita: confirma el toque, como una app de verdad
    onPress();
  }

  // ← aquí va tu return (abajo están las pistas)
}

// StyleSheet: objetos de JS con nombres de CSS en camelCase y números SIN unidades
const estilos = StyleSheet.create({
  tarjeta: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, overflow: 'hidden', elevation: 2 }, // row: aquí flex es columna por omisión; elevation = sombra en Android
  imagen: { width: 96, height: 96 }, // sin tamaño, una imagen remota NO se ve
  cuerpo: { flex: 1, padding: 12, gap: 6 },
  nombre: { fontSize: 16, fontWeight: '700', color: '#0f2233' },
  minutos: { color: '#6b7f93', fontSize: 13 },
  descripcion: { color: '#33475b', fontSize: 14, lineHeight: 20 },
});
```

Ahora **escribe el `return`** con la tabla de arriba. Es la tarjeta de siempre, con otras etiquetas:

- Todo va dentro de un `<Pressable>` que llama a `tocar` y usa `estilos.tarjeta`.
- A la izquierda, la `<Image>` con `urlImagen(clase.imagen)` y `estilos.imagen`.
- A la derecha, una `<View>` con `estilos.cuerpo` que tenga:
  - el nombre de la clase (`estilos.nombre`);
  - la categoría y los minutos: `fuerza · 45 min` (`estilos.minutos`);
  - la descripción, **sólo si `abierta`** (`estilos.descripcion`).

<details>
<summary>Ver la solución (intenta primero)</summary>

```tsx
  return (
    // Pressable = el botón: onPress en lugar de onClick
    <Pressable onPress={tocar} style={estilos.tarjeta}>
      {/* source con { uri } para imágenes de internet, y siempre con tamaño */}
      <Image source={{ uri: urlImagen(clase.imagen) }} style={estilos.imagen} />
      <View style={estilos.cuerpo}>
        <Text style={estilos.nombre}>{clase.nombre}</Text>
        <Text style={estilos.minutos}>{clase.categoria} · {clase.duracionMin} min</Text>
        {/* el && de siempre: la descripción sólo existe si la tarjeta está abierta */}
        {abierta && <Text style={estilos.descripcion}>{clase.descripcion}</Text>}
      </View>
    </Pressable>
  );
```

</details>

## Paso 2 · La lista

Reemplaza `App.tsx`:

```tsx
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { TarjetaClase } from './src/componentes/TarjetaClase.tsx';
import { useClases } from './src/hooks/useClases.ts'; // EL MISMO hook de React, sin cambiar una letra

export default function App() {
  const { clases, cargando, error, reintentar } = useClases();
  const [abierta, setAbierta] = useState<number | null>(null); // id de la tarjeta abierta (o ninguna)

  return (
    // SafeArea: deja libre la muesca y la barra de estado; el Provider es quien mide la pantalla
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="light" />
        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>Gimnasio Titanes</Text>
          {/* ← aquí va la distancia del Paso 3 */}
        </View>

        {cargando ? (
          <ActivityIndicator size="large" style={{ marginTop: 40 }} /> // el «Cargando…» nativo
        ) : error ? (
          <View style={estilos.error}>
            <Text style={estilos.errorTexto}>{error}</Text>
            <Pressable onPress={reintentar} style={estilos.boton}>
              <Text style={estilos.botonTexto}>Reintentar</Text>
            </Pressable>
          </View>
        ) : (
          // FlatList y no .map(): da el scroll y sólo dibuja lo que cabe en pantalla
          <FlatList
            data={clases}
            keyExtractor={(c) => String(c.id)} // el key de React, como texto
            contentContainerStyle={{ padding: 16 }}
            refreshing={cargando} // el circulito de «jalar para recargar»
            onRefresh={reintentar} // qué hacer al jalar hacia abajo
            renderItem={({ item }) => (
              <TarjetaClase
                clase={item}
                abierta={abierta === item.id}
                onPress={() => setAbierta(abierta === item.id ? null : item.id)} // abre o cierra
              />
            )}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#f4f7fa' }, // flex: 1 = ocupa toda la pantalla
  encabezado: { backgroundColor: '#0f2233', padding: 16, gap: 4 },
  titulo: { color: '#fff', fontSize: 22, fontWeight: '800' },
  distancia: { color: '#8cc63f', fontSize: 14, fontWeight: '600' }, // la usa el Paso 3
  error: { padding: 24, alignItems: 'center', gap: 12 },
  errorTexto: { color: '#a8324a', textAlign: 'center' },
  boton: { backgroundColor: '#1fa8e0', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
```

En Expo Go: salen las clases. Toca una (vibra y se abre su descripción) y **jala hacia abajo** para
recargar.

## Paso 3 · El GPS

Un módulo nativo se usa en dos pasos, **siempre en este orden**: pedir permiso (el sistema enseña
**su** ventana) y luego leer el dato. Si el usuario dice que no, la app sigue funcionando.

Crea `src/hooks/useDistancia.ts`:

```ts
import { useEffect, useState } from 'react';
import * as Location from 'expo-location'; // el módulo de Expo que habla con el GPS

const GIMNASIO = { latitude: 27.4918, longitude: -109.9705 }; // ITSON Náinari, aproximado

// Cuatro casos posibles; TypeScript obliga a revisar cuál es antes de usar km o mensaje
type Estado =
  | { tipo: 'buscando' }
  | { tipo: 'sin-permiso' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'listo'; km: number };

export function useDistancia() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'buscando' });

  useEffect(() => {
    let vigente = true; // si el componente se desmonta, ya no se actualiza el estado

    async function medir() {
      // 1. Pedir permiso: el sistema enseña SU ventana de «¿Permitir ubicación?»
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (vigente) setEstado({ tipo: 'sin-permiso' }); // dijo que no: la app sigue sin GPS
        return;
      }
      // 2. Leer la posición: tarda (busca satélites), por eso es async y hay estado «buscando»
      const posicion = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (vigente) setEstado({ tipo: 'listo', km: distanciaKm(posicion.coords, GIMNASIO) });
    }

    medir().catch(() => { if (vigente) setEstado({ tipo: 'error', mensaje: 'GPS no disponible' }); });
    return () => { vigente = false; }; // limpieza, como en la Unidad III
  }, []);

  return estado;
}

// Fórmula de haversine: distancia en línea recta entre dos puntos de la Tierra (no en coche)
type Punto = { latitude: number; longitude: number };
function distanciaKm(a: Punto, b: Punto): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h)); // 6371 = radio de la Tierra en km
}
```

En `App.tsx`, el import arriba y la llamada dentro de `App()`:

```tsx
import { useDistancia } from './src/hooks/useDistancia.ts';

const distancia = useDistancia(); // junto a useClases()
```

Y debajo del título, donde dice «aquí va la distancia»:

```tsx
{/* Un solo <Text> con los cuatro casos: sólo se pinta el que coincide */}
<Text style={estilos.distancia}>
  {distancia.tipo === 'buscando' && 'Buscando tu ubicación…'}
  {distancia.tipo === 'sin-permiso' && 'Sin permiso de ubicación'}
  {distancia.tipo === 'error' && distancia.mensaje}
  {distancia.tipo === 'listo' && `Estás a ${distancia.km.toFixed(1)} km del gimnasio`}
</Text>
```

Acepta el permiso: «Estás a X km del gimnasio». Niégalo (Ajustes → Apps → Expo Go → Permisos):
«Sin permiso de ubicación», y **el catálogo sigue funcionando**.

## Paso 4 · Lo que genera Expo, y el APK

Haz commit y genera el proyecto de Android:

```bash
git add .
git commit -m "Práctica 25"
npx expo prebuild --platform android   # Expo crea la carpeta android/ a partir de app.json
```

**Lo que hizo Expo por ti.** Abre la carpeta `android/`: es un proyecto de **Android Studio** de
verdad, el mismo que harías a mano en Kotlin.

| Archivo | Qué es | De dónde salió |
|---|---|---|
| `android/app/src/main/AndroidManifest.xml` | La «ficha» de la app para Android: permisos y configuración | `app.json` y los módulos |
| ↳ `ACCESS_FINE_LOCATION` | El permiso del GPS | El plugin `expo-location` de `app.json` |
| ↳ `VIBRATE` | El permiso de vibrar | `expo-haptics` |
| ↳ `usesCleartextTraffic="true"` | Deja usar una API `http://` (sin la «s») | `expo-build-properties` de `app.json` |
| `android/app/src/main/java/mx/itson/titanes/` | `MainActivity.kt`: la pantalla de Android que arranca tu React | El `package` de `app.json` |
| `android/gradlew.bat` | Gradle, el compilador de Android | Expo |

Ahora compila:

```bash
cd android
.\gradlew.bat assembleRelease   # compila y EMPACA tu JavaScript dentro del APK
```

La primera vez tarda (baja Gradle). El APK queda en
`android/app/build/outputs/apk/release/app-release.apk`. Pásalo a tu celular e instálalo: abre
**sin Expo Go**.

> Se compila **release** y no *debug*: el *debug* de React Native no trae tu JavaScript, lo pide al
> servidor de Expo de tu computadora y sin él abre en rojo. El *release* lo empaca.

> La IP de `.env` queda **dentro** del APK. Si cambias de red, cambia `.env` y vuelve a compilar.

---

## Entregable

Repositorio **`Gimnasio-Movil`** (público), rama `practica-25`, con `evidencias/` que tenga capturas
**del celular** de:

1. El catálogo de clases.
2. La distancia al gimnasio.
3. El mensaje «Sin permiso de ubicación».
4. El `AndroidManifest.xml` generado, con los permisos de ubicación.
5. La terminal con `BUILD SUCCESSFUL`.
6. La app instalada en el menú del teléfono.

**El `.apk` no se sube al repositorio** (pesa mucho): súbelo a iVirtual junto con el enlace.

## Preguntas (respóndelas en tu README)

1. ¿En qué se diferencia una app de React Native de una página web dentro de una app?
2. ¿Qué archivos de la app de React reusaste sin cambios y por qué se pudo?
3. ¿Por qué en el celular no sirve `http://localhost:3000`?
4. ¿Qué agregó `expo prebuild` al `AndroidManifest.xml` y de dónde lo sacó?
5. ¿Qué hace la app si niegas el permiso de ubicación y por qué es importante?

## Si algo falla

| Síntoma | Qué hacer |
|---|---|
| «No hay conexión con http://192.168…» | Revisa la IP del `.env`, la red Wi‑Fi y el firewall; reinicia `npx expo start` |
| `Text strings must be rendered within a <Text> component.` | Hay texto fuera de un `<Text>` |
| La imagen no se ve | A `<Image>` le falta `width` y `height` |
| Expo Go dice que el proyecto es de otra versión | Actualiza Expo Go en la Play Store |
| `Filename longer than 260 characters` | Mueve el proyecto a `C:\dev\` y repite `prebuild` |
| `SDK location not found` | Abre la carpeta `android/` una vez en Android Studio |
| El APK abre en rojo: *Unable to load script* | Compilaste *debug*: usa `assembleRelease` |
| En Expo Go funciona y en el APK no carga nada | Compilaste con otra IP: corrige `.env` y vuelve a compilar |

---

## Para ir más allá

| Para qué | Dónde |
|---|---|
| Documentación de Expo (empieza por el tutorial) | <https://docs.expo.dev/> |
| Componentes y APIs de React Native | <https://reactnative.dev/docs/components-and-apis> |
| `expo-location` y el resto de módulos nativos | <https://docs.expo.dev/versions/latest/sdk/location/> |
| **EAS Build**: compilar el APK en la nube, sin Android Studio | <https://docs.expo.dev/build/introduction/> |
| Publicar en la Play Store | <https://docs.expo.dev/submit/android/> |

---

# Entrega · Práctica 25

**Alumno:** _(tu nombre y ID)_  
**Repositorio:** Gimnasio-Movil · rama `practica-25`  
**APK (iVirtual / Drive):** _(pega aquí el enlace)_

## Lo que se hizo

- `src/componentes/TarjetaClase.tsx`: tarjeta de la clase escrita con `Pressable`, `Image`, `View` y `Text`.
- `App.tsx`: catálogo con `FlatList` (cargando con `ActivityIndicator`, error con botón «Reintentar» y *pull to refresh*).
- `src/hooks/useDistancia.ts`: pide permiso con `expo-location`, lee el GPS y calcula la distancia con haversine; muestra los cuatro estados (buscando, sin permiso, error, listo).
- `npx expo prebuild --platform android` + `gradlew.bat assembleRelease` para generar el APK instalable sin Expo Go.

## Evidencias (`evidencias/`)

| # | Captura | Archivo |
|---|---|---|
| 1 | Catálogo de clases (en el celular) | `evidencias/01-catalogo.png` |
| 2 | Distancia al gimnasio (en el celular) | `evidencias/02-distancia.png` |
| 3 | «Sin permiso de ubicación» (en el celular) | `evidencias/03-sin-permiso.png` |
| 4 | `AndroidManifest.xml` con los permisos de ubicación | `evidencias/04-manifest.png` |
| 5 | Terminal con `BUILD SUCCESSFUL` | `evidencias/05-build-successful.png` |
| 6 | App instalada en el menú del teléfono | `evidencias/06-app-instalada.png` |

## Respuestas

### 1. ¿En qué se diferencia una app de React Native de una página web dentro de una app?

Una página web dentro de una app (un *WebView*) es un navegador incrustado: el HTML, el CSS y el JavaScript se dibujan con el motor del navegador y todo es DOM (`<div>`, `<p>`, `<img>`).

React Native **no usa HTML ni navegador**. El código de React corre en un motor de JavaScript dentro del teléfono (**Hermes**) y cada `<View>`, `<Text>`, `<Image>` o `<Pressable>` se convierte en una **vista nativa de Android**, la misma que usaría una app hecha en Kotlin. Por eso la app se ve y se siente nativa (scroll, sombras, gestos) y puede hablar con módulos nativos como el GPS o la vibración. No hay DOM ni CSS: los estilos son objetos de JavaScript con `StyleSheet.create`, y todo texto debe ir dentro de `<Text>`.

### 2. ¿Qué archivos de la app de React reusaste sin cambios y por qué se pudo?

Se reusaron **`src/tipos.ts`**, **`src/servicios/gimnasio.ts`** y **`src/hooks/useClases.ts`**.

Se pudo porque **no dibujan pantalla**: son TypeScript/JavaScript puro (tipos, llamadas HTTP con axios, y un hook con `useState`/`useEffect`). React Native usa el mismo React, así que los hooks, el estado y las props funcionan igual. Lo único que cambia entre web y móvil es la capa de la interfaz (`<div>` → `<View>`, etc.). Sólo `api.ts` se adaptó: lee la URL de `EXPO_PUBLIC_API_URL` en lugar de usar `localhost`.

### 3. ¿Por qué en el celular no sirve `http://localhost:3000`?

Porque `localhost` (127.0.0.1) siempre significa **«esta misma máquina»**. Dentro del celular, `localhost` es **el propio celular**, no la computadora donde corre `gimnasio-backend`, y en el teléfono no hay nada escuchando en el puerto 3000. Por eso hay que usar la **IP de la computadora en la red Wi‑Fi** (por ejemplo `http://192.168.1.50:3000`), con el celular en la misma red y el firewall permitiendo el puerto 3000.

### 4. ¿Qué agregó `expo prebuild` al `AndroidManifest.xml` y de dónde lo sacó?

`expo prebuild` genera la carpeta `android/` (un proyecto real de Android Studio) y escribe el `AndroidManifest.xml` a partir de **`app.json`**, de la **plantilla base de Expo** y de los **módulos instalados**:

| Lo que agregó | De dónde lo sacó |
|---|---|
| `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION` (permisos del GPS) | El plugin **`expo-location`** declarado en `app.json` (el texto de `locationWhenInUsePermission` también sale de ahí) |
| `VIBRATE` | El módulo **`expo-haptics`** |
| `android:usesCleartextTraffic="true"` | El plugin **`expo-build-properties`** de `app.json` (permite usar la API `http://` sin la «s») |
| `INTERNET` y otros permisos básicos | La plantilla base de Expo y sus módulos |
| `package="mx.itson.titanes"` / `MainActivity.kt` | El campo `android.package` de `app.json` |

En resumen: no se escribió nada a mano; Expo lo **deduce de `app.json` y de las dependencias**.

### 5. ¿Qué hace la app si niegas el permiso de ubicación y por qué es importante?

La app **no se cae**: el hook `useDistancia` detecta que el permiso no fue `granted`, pasa al estado `sin-permiso` y el encabezado muestra **«Sin permiso de ubicación»**; el **catálogo sigue funcionando normal**, sólo desaparece la distancia.

Es importante porque el permiso es **decisión del usuario**: la app no puede asumir que siempre habrá GPS (el usuario puede negarlo, apagarlo o no tener señal). Una app bien hecha debe **degradar con gracia** (seguir ofreciendo lo que sí puede hacer), respetar la privacidad del usuario y no truenar ni quedarse bloqueada esperando un dato que nunca llegará. Además, Android y la Play Store exigen pedir el permiso en el momento adecuado y manejar la negativa.
