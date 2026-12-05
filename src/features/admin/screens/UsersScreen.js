import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import AdminLayout from '../layouts/AdminLayout';
import { eliminarUsuario, obtenerUsuarios } from '../../../repositories/usuariosRepository';

export default function UsersScreen({ navigate, onOpen }) {
  const [busqueda, setBusqueda] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const cargarUsuarios = useCallback(async (texto) => {
    try {
      const datos = await obtenerUsuarios(texto);
      setUsuarios(datos);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    cargarUsuarios(busqueda);
  }, [cargarUsuarios, busqueda]));

  const irA = (screenKey, params) => {
    if (navigate) {
      navigate(screenKey, params);
    } else if (onOpen) {
      onOpen(screenKey, params);
    }
  };

  const ejecutarEliminar = async (usuario) => {
    try {
      await eliminarUsuario(usuario.id_usuario);
      setMensaje(`Usuario "${usuario.nombre}" eliminado.`);
      await cargarUsuarios(busqueda);
    } catch (error) {
      const msg = String(error).includes('FOREIGN KEY')
        ? 'No se puede eliminar porque tiene servicios o solicitudes asociadas. Puedes editarlo y cambiar su estado a Inactivo.'
        : 'No se pudo eliminar el usuario.';
      setMensaje(msg);
      Alert.alert('No se pudo eliminar', msg);
    }
  };

  const confirmarEliminar = (usuario) => {
    const textoConfirmar = `¿Eliminar a ${usuario.nombre} ${usuario.apellido_paterno}?`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(textoConfirmar)) {
        ejecutarEliminar(usuario);
      }
      return;
    }

    Alert.alert('Eliminar usuario', textoConfirmar, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => ejecutarEliminar(usuario) },
    ]);
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Usuarios</Text>
        <Text style={styles.subtitulo}>{usuarios.length} usuarios registrados</Text>

        <View style={styles.cajaBusqueda}>
          <Text style={styles.iconoLupa}>🔍</Text>
          <TextInput
            style={styles.inputBusqueda}
            placeholder="Buscar por nombre o correo..."
            placeholderTextColor="#94a3b8"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <Pressable style={styles.boton} onPress={() => irA('createUser')}>
          <Text style={styles.textoBoton}>Nuevo usuario →</Text>
        </Pressable>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        {cargando ? (
          <ActivityIndicator size="large" color="#16805f" style={{ marginTop: 24 }} />
        ) : (
          <View style={styles.tarjeta}>
            {usuarios.length > 0 ? (
              usuarios.map((u, i) => {
                const activo = u.estado === 'Activo';
                return (
                  <View
                    key={u.id_usuario}
                    style={[styles.fila, i < usuarios.length - 1 && styles.bordeFila]}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarTexto}>
                        {(u.nombre || 'U').charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.info}>
                      <Text style={styles.nombre}>
                        {u.nombre} {u.apellido_paterno}
                      </Text>
                      <Text style={styles.correo}>{u.correo}</Text>
                      <Text style={styles.rol}>{u.rol_nombre}</Text>
                    </View>

                    <View style={styles.derecha}>
                      <View style={[styles.badge, activo ? styles.badgeVerde : styles.badgeGris]}>
                        <Text style={[styles.textoBadge, activo ? styles.textoVerde : styles.textoGris]}>
                          {u.estado}
                        </Text>
                      </View>
                      <View style={styles.acciones}>
                        <Pressable onPress={() => irA('editUser', { usuario: u })}>
                          <Text style={styles.textoEditar}>Editar</Text>
                        </Pressable>
                        <Pressable onPress={() => confirmarEliminar(u)}>
                          <Text style={styles.textoEliminar}>Eliminar</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.vacio}>
                <Text style={styles.vacioTexto}>No se encontraron usuarios</Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  subtitulo: { fontSize: 13, color: '#64748b', marginBottom: 14 },
  cajaBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  iconoLupa: { fontSize: 14, marginRight: 8 },
  inputBusqueda: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1f2937' },
  boton: {
    backgroundColor: '#16805f',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 14,
  },
  textoBoton: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  mensaje: {
    marginBottom: 10,
    fontSize: 13,
    fontWeight: '600',
    color: '#16805f',
    textAlign: 'center',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
  },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  bordeFila: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: { fontSize: 16, fontWeight: 'bold', color: '#16805f' },
  info: { flex: 1 },
  nombre: { fontSize: 15, fontWeight: 'bold', color: '#1f2937' },
  correo: { fontSize: 12, color: '#64748b' },
  rol: { fontSize: 11, fontWeight: '600', color: '#16805f', marginTop: 2 },
  derecha: { alignItems: 'flex-end', gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeVerde: { backgroundColor: '#d1fae5' },
  badgeGris: { backgroundColor: '#f1f5f9' },
  textoBadge: { fontSize: 11, fontWeight: 'bold' },
  textoVerde: { color: '#065f46' },
  textoGris: { color: '#64748b' },
  acciones: { flexDirection: 'row', gap: 10 },
  textoEditar: { fontSize: 12, fontWeight: '600', color: '#16805f' },
  textoEliminar: { fontSize: 12, fontWeight: '600', color: '#dc2626' },
  vacio: { paddingVertical: 20, alignItems: 'center' },
  vacioTexto: { fontSize: 14, color: '#64748b' },
});
