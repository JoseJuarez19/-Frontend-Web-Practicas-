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
