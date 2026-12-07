import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Switch,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AdminLayout from '../layouts/AdminLayout';
import { actualizarCategoria, crearCategoria } from '../../../repositories/categoriasRepository';

export default function CreateCategoryScreen({ categoria }) {
  const esEdicion = Boolean(categoria);

  const [nombre, setNombre] = useState(categoria?.nombre || '');
  const [descripcion, setDescripcion] = useState(categoria?.descripcion || '');
  const [color, setColor] = useState(categoria?.color || '#16805f');
  const [icono, setIcono] = useState(categoria?.icono || '✎');
  const [activa, setActiva] = useState(categoria ? categoria.estado === 'Activa' : true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const colores = ['#16805f', '#3c9d74', '#c99a2e', '#4f7cac', '#b3566b', '#6b5b95'];
  const iconos = ['✎', '✦', '⌂', '▣', '♡', '✿'];

  const guardarCategoria = async () => {
    if (!nombre.trim() || !descripcion.trim()) {
      setMensaje('Todos los campos son obligatorios.');
      Alert.alert('Campos incompletos', 'Todos los campos son obligatorios.');
      return;
    }

    setGuardando(true);
    setMensaje('');

    try {
      const datos = {
        nombre,
        descripcion,
        icono,
        color,
        estado: activa ? 'Activa' : 'Inactiva',
      };

      if (esEdicion) {
        await actualizarCategoria(categoria.id_categoria, datos);
        setMensaje('La categoría se actualizó correctamente.');
        Alert.alert('Categoría actualizada', 'Los cambios se guardaron correctamente.');
      } else {
        await crearCategoria(datos);
        setNombre('');
        setDescripcion('');
        setColor('#16805f');
        setIcono('✎');
        setActiva(true);
        setMensaje('La categoría se guardó correctamente.');
        Alert.alert('Categoría creada', 'La categoría se guardó correctamente.');
      }
    } catch (error) {
      if (String(error).includes('UNIQUE')) {
        setMensaje('Ya existe una categoría con ese nombre.');
        Alert.alert('Nombre duplicado', 'Ya existe una categoría con ese nombre.');
      } else {
        setMensaje('No se pudo guardar la categoría.');
        Alert.alert('Error', 'No se pudo guardar la categoría.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitulo}>
          {esEdicion ? 'Modifica los datos de la categoría' : 'Define cómo se agrupan los servicios'}
        </Text>

        <View style={styles.tarjeta}>
          <Text style={styles.etiqueta}>Nombre de la categoría</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Creatividad"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.etiqueta}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.area]}
            placeholder="Describe qué tipo de servicios incluye"
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
          />

          <Text style={styles.etiqueta}>Color</Text>
          <View style={styles.fila}>
            {colores.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                style={[styles.color, { backgroundColor: c }, color === c && styles.activo]}
              />
            ))}
          </View>

          <Text style={styles.etiqueta}>Ícono</Text>
          <View style={styles.fila}>
            {iconos.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => setIcono(ic)}
                style={[styles.caja, icono === ic && styles.cajaActiva]}
              >
                <Text style={[styles.icono, icono === ic && { color: '#fff' }]}>{ic}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.etiqueta}>Estado</Text>
          <View style={styles.filaSwitch}>
            <Text style={activa ? styles.estadoActivo : styles.estadoInactivo}>
              {activa ? 'Activa' : 'Inactiva'}
            </Text>
            <Switch
              value={activa}
              onValueChange={setActiva}
              trackColor={{ false: '#cbd5e1', true: '#16805f' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        <Pressable style={styles.boton} onPress={guardarCategoria} disabled={guardando}>
          <Text style={styles.textoBoton}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Guardar categoría'}
          </Text>
        </Pressable>

        {guardando && (
          <ActivityIndicator size="small" color="#16805f" style={{ marginVertical: 10 }} />
        )}

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        <View style={{ height: 35 }} />
      </ScrollView>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  subtitulo: { fontSize: 13, color: '#64748b', marginBottom: 14 },
  tarjeta: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  etiqueta: { fontSize: 13, fontWeight: '600', color: '#1f2937', marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  area: { minHeight: 70, textAlignVertical: 'top' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 4 },
  color: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: 'transparent' },
  activo: { borderColor: '#1f2937' },
  caja: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cajaActiva: { backgroundColor: '#16805f' },
  icono: { fontSize: 18, color: '#64748b' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  chipActivo: { backgroundColor: '#16805f' },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  estadoActivo: { color: '#16805f', fontWeight: 'bold', fontSize: 14 },
  estadoInactivo: { color: '#64748b', fontWeight: 'bold', fontSize: 14 },
  textoBlanco: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  textoGris: { color: '#64748b', fontWeight: 'bold', fontSize: 13 },
  boton: { backgroundColor: '#16805f', padding: 13, borderRadius: 8, alignItems: 'center' },
  textoBoton: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  mensaje: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#16805f',
  },
});
