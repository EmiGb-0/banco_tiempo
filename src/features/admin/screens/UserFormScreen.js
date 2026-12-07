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
import { actualizarUsuario, crearUsuario } from '../../../repositories/usuariosRepository';

export default function UserFormScreen({ usuario }) {
  const esEdicion = Boolean(usuario);

  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [apellidoPaterno, setApellidoPaterno] = useState(usuario?.apellido_paterno || '');
  const [apellidoMaterno, setApellidoMaterno] = useState(usuario?.apellido_materno || '');
  const [correo, setCorreo] = useState(usuario?.correo || '');
  const [contrasena, setContrasena] = useState('');
  const [telefono, setTelefono] = useState(usuario?.telefono || '');
  const [idRol, setIdRol] = useState(usuario?.id_rol || 2);
  const [activo, setActivo] = useState(usuario ? usuario.estado === 'Activo' : true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const roles = [
    { id: 2, label: 'Usuario' },
    { id: 1, label: 'Administrador' },
  ];

  const guardarUsuario = async () => {
    if (!nombre.trim() || !apellidoPaterno.trim() || !correo.trim()) {
      setMensaje('Nombre, apellido paterno y correo son obligatorios.');
      Alert.alert('Campos incompletos', 'Nombre, apellido paterno y correo son obligatorios.');
      return;
    }

    if (!esEdicion && !contrasena.trim()) {
      setMensaje('Ingresa una contraseña para el nuevo usuario.');
      Alert.alert('Contraseña requerida', 'Ingresa una contraseña para el nuevo usuario.');
      return;
    }

    setGuardando(true);
    setMensaje('');

    try {
      const datos = {
        id_rol: idRol,
        nombre,
        apellido_paterno: apellidoPaterno,
        apellido_materno: apellidoMaterno,
        correo,
        contrasena_hash: contrasena,
        telefono,
        estado: activo ? 'Activo' : 'Inactivo',
      };

      if (esEdicion) {
        await actualizarUsuario(usuario.id_usuario, datos);
        setMensaje('Usuario actualizado correctamente.');
        Alert.alert('Usuario actualizado', 'Los cambios se guardaron correctamente.');
      } else {
        await crearUsuario(datos);
        setNombre('');
        setApellidoPaterno('');
        setApellidoMaterno('');
        setCorreo('');
        setContrasena('');
        setTelefono('');
        setIdRol(2);
        setActivo(true);
        setMensaje('Usuario registrado correctamente.');
        Alert.alert('Usuario creado', 'El usuario se dio de alta correctamente.');
      }
    } catch (error) {
      if (String(error).includes('UNIQUE')) {
        setMensaje('Ya existe un usuario con ese correo.');
        Alert.alert('Correo duplicado', 'Ya existe un usuario con ese correo.');
      } else {
        setMensaje('No se pudo guardar el usuario.');
        Alert.alert('Error', 'No se pudo guardar el usuario.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitulo}>
          {esEdicion ? 'Actualiza los datos del usuario' : 'Alta de usuario en la plataforma'}
        </Text>

        <View style={styles.tarjeta}>
          <Text style={styles.etiqueta}>Nombre *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Laura"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.etiqueta}>Apellido paterno *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. García"
            value={apellidoPaterno}
            onChangeText={setApellidoPaterno}
          />

          <Text style={styles.etiqueta}>Apellido materno</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Pérez"
            value={apellidoMaterno}
            onChangeText={setApellidoMaterno}
          />

          <Text style={styles.etiqueta}>Correo electrónico *</Text>
          <TextInput
            style={styles.input}
            placeholder="correo@universidad.edu"
            autoCapitalize="none"
            keyboardType="email-address"
            value={correo}
            onChangeText={setCorreo}
          />

          <Text style={styles.etiqueta}>
            {esEdicion ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={esEdicion ? 'Dejar vacío para mantener la actual' : 'Crea una contraseña'}
            secureTextEntry
            value={contrasena}
            onChangeText={setContrasena}
          />

          <Text style={styles.etiqueta}>Teléfono</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 4421234567"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />

          <Text style={styles.etiqueta}>Rol</Text>
          <View style={styles.fila}>
            {roles.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => setIdRol(r.id)}
                style={[styles.chip, idRol === r.id && styles.chipActivo]}
              >
                <Text style={idRol === r.id ? styles.textoBlanco : styles.textoGris}>
                  {r.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.etiqueta}>Estado</Text>
          <View style={styles.filaSwitch}>
            <Text style={activo ? styles.estadoActivo : styles.estadoInactivo}>
              {activo ? 'Activo' : 'Inactivo'}
            </Text>
            <Switch
              value={activo}
              onValueChange={setActivo}
              trackColor={{ false: '#cbd5e1', true: '#16805f' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        <Pressable style={styles.boton} onPress={guardarUsuario} disabled={guardando}>
          <Text style={styles.textoBoton}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Registrar usuario'}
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
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 4 },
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
