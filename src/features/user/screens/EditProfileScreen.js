import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { colors, styles } from '../styles';
import { actualizarUsuario, obtenerResumenUsuario } from '../../../repositories/usuariosRepository';

export default function EditProfileScreen({ onBack, onOpen, currentUser, onUpdateUser }) {
    const idUsuario = currentUser?.id_usuario || 2;
    const [nombre, setNombre] = useState(currentUser?.nombre || '');
    const [apellidoPaterno, setApellidoPaterno] = useState(currentUser?.apellido_paterno || '');
    const [correo, setCorreo] = useState(currentUser?.correo || '');
    const [descripcion, setDescripcion] = useState(currentUser?.descripcion || '');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        obtenerResumenUsuario(idUsuario)
            .then(({ usuario }) => {
                if (usuario) {
                    setNombre(usuario.nombre || '');
                    setApellidoPaterno(usuario.apellido_paterno || '');
                    setCorreo(usuario.correo || '');
                    setDescripcion(usuario.descripcion || '');
                }
            })
            .catch(() => {});
    }, [idUsuario]);

    const guardarCambios = async () => {
        if (!nombre.trim() || !apellidoPaterno.trim() || !correo.trim()) {
            setError('Nombre, apellido y correo son obligatorios.');
            return;
        }
        setGuardando(true);
        setError('');
        try {
            await actualizarUsuario(idUsuario, {
                id_rol: currentUser?.id_rol || 2,
                nombre,
                apellido_paterno: apellidoPaterno,
                apellido_materno: currentUser?.apellido_materno || null,
                correo,
                telefono: currentUser?.telefono || null,
                descripcion,
                estado: 'Activo',
            });
            if (onUpdateUser) {
                onUpdateUser({
                    ...(currentUser || { id_usuario: idUsuario, id_rol: 2 }),
                    nombre: nombre.trim(),
                    apellido_paterno: apellidoPaterno.trim(),
                    correo: correo.trim().toLowerCase(),
                    descripcion: descripcion.trim(),
                });
            }
            Alert.alert('Perfil actualizado', 'Tus datos se guardaron correctamente.');
            onOpen('profile');
        } catch (e) {
            setError('No se pudo actualizar el perfil.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <UserLayout>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack('profile')} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Mi perfil</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>Editar perfil</Text>
            <View style={styles.row}>
                <Image source={photos.alex} accessible={false} style={local.avatar} />
                <Text style={styles.accent}>Foto de perfil</Text>
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                    style={[styles.field, { color: colors.text }]}
                    value={nombre}
                    onChangeText={setNombre}
                    placeholder="Nombre"
                    placeholderTextColor={colors.muted}
                />
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Apellido paterno</Text>
                <TextInput
                    style={[styles.field, { color: colors.text }]}
                    value={apellidoPaterno}
                    onChangeText={setApellidoPaterno}
                    placeholder="Apellido paterno"
                    placeholderTextColor={colors.muted}
                />
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                    style={[styles.field, { color: colors.text }]}
                    value={correo}
                    onChangeText={setCorreo}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="Correo electrónico"
                    placeholderTextColor={colors.muted}
                />
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Sobre mí</Text>
                <TextInput
                    style={[styles.field, styles.multiline, { color: colors.text }]}
                    value={descripcion}
                    onChangeText={setDescripcion}
                    placeholder="Cuéntanos sobre ti"
                    placeholderTextColor={colors.muted}
                    multiline
                />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable accessibilityRole="button" onPress={guardarCambios} disabled={guardando} style={styles.action}>
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>{guardando ? 'Guardando...' : 'Guardar cambios'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onOpen('profile')} style={[styles.action, styles.outline]}>
                <Text style={[styles.actionText, styles.outlineText]}>Cancelar</Text>
            </Pressable>
        </UserLayout>
    );
}

const local = StyleSheet.create({ avatar: { width: 72, height: 72, borderRadius: 36 } });
