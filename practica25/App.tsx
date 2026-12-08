import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { TarjetaClase } from './src/componentes/TarjetaClase.tsx';
import { useClases } from './src/hooks/useClases.ts'; // EL MISMO hook de React, sin cambiar una letra
import { useDistancia } from './src/hooks/useDistancia.ts';

export default function App() {
  const { clases, cargando, error, reintentar } = useClases();
  const distancia = useDistancia(); // { tipo: 'buscando' | 'sin-permiso' | 'error' | 'listo' }
  const [abierta, setAbierta] = useState<number | null>(null); // id de la tarjeta abierta (o ninguna)

  return (
    // SafeArea: deja libre la muesca y la barra de estado; el Provider es quien mide la pantalla
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="light" />
        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>Gimnasio Titanes</Text>
          {/* Un solo <Text> con los cuatro casos: sólo se pinta el que coincide */}
          <Text style={estilos.distancia}>
            {distancia.tipo === 'buscando' && 'Buscando tu ubicación…'}
            {distancia.tipo === 'sin-permiso' && 'Sin permiso de ubicación'}
            {distancia.tipo === 'error' && distancia.mensaje}
            {/* toFixed(1) = un decimal: 3.2 km */}
            {distancia.tipo === 'listo' &&
              `Estás a ${distancia.km.toFixed(1)} km del gimnasio`}
          </Text>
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
