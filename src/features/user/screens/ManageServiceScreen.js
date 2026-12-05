import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { camera, cameraAvailability, credits, time } from '../services';
import { styles } from '../styles';
import {
    cambiarEstadoServicio,
    eliminarServicio,
    obtenerServicio,
} from '../../../repositories/serviciosRepository';

export default function ManageServiceScreen({ onBack, onOpen, idServicio }) {
    const [servicio, setServicio] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState('');

    const cargar = useCallback(async () => {
        try {
            const dato = await obtenerServicio(idServicio);
            setServicio(dato);
        } catch (error) {
            console.error('Error al cargar servicio:', error);
        } finally {
            setCargando(false);
        }
    }, [idServicio]);

    useFocusEffect(useCallback(() => {
        cargar();
    }, [cargar]));

    const toggleEstado = async () => {
        if (!servicio) return;
        const nuevoEstado = servicio.estado === 'Publicado' ? 'Pausado' : 'Publicado';
        await cambiarEstadoServicio(servicio.id_servicio, nuevoEstado);
        setMensaje(`Estado actualizado a ${nuevoEstado}.`);
        await cargar();
    };

    const ejecutarEliminar = async () => {
        if (!servicio) return;
        try {
            await eliminarServicio(servicio.id_servicio);
            Alert.alert('Servicio eliminado', 'El servicio se eliminó correctamente.');
            onOpen('myServices');
        } catch (error) {
            const msg = String(error).includes('FOREIGN KEY')
                ? 'No se puede eliminar porque tiene solicitudes asociadas. Puedes pausar la publicación.'
                : 'No se pudo eliminar el servicio.';
            setMensaje(msg);
            Alert.alert('No se pudo eliminar', msg);
        }
    };

    const confirmarEliminar = () => {
        if (!servicio) return;
        const texto = `¿Eliminar el servicio "${servicio.titulo}"?`;
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined' && window.confirm(texto)) {
                ejecutarEliminar();
            }
            return;
        }
        Alert.alert('Eliminar servicio', texto, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Eliminar', style: 'destructive', onPress: ejecutarEliminar },
        ]);
    };

    if (cargando) {
        return (
            <UserLayout contentStyle={styles.list}>
                <ActivityIndicator size="large" color="#16805f" style={{ marginTop: 40 }} />
            </UserLayout>
        );
    }

    if (!servicio) {
        return (
            <UserLayout contentStyle={styles.list}>
                <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack('myServices')} style={styles.row}>
                    <Image source={icons.back} accessible={false} />
                    <Text style={styles.muted}>Mis servicios</Text>
                </Pressable>
                <Text style={styles.heading}>No hay servicios disponibles</Text>
            </UserLayout>
        );
    }

    const horas = Number(servicio.duracion_estimada) || 1;

    return (
        <UserLayout contentStyle={styles.list}>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack('myServices')} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Mis servicios</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>Administrar servicio</Text>
            <Image source={camera.photo} accessible={false} style={local.banner} />
            <View style={styles.badge}>
                <Image source={servicio.estado === 'Pausado' ? icons.pause : icons.eye} accessible={false} />
                <Text style={styles.badgeText}>{servicio.estado}</Text>
            </View>
            <View style={styles.stack}>
                <Text style={styles.heading}>{servicio.titulo}</Text>
                <Text style={styles.small}>{servicio.categoria_nombre} · {servicio.modalidad}</Text>
            </View>
            <View style={[styles.panel, styles.row, { padding: 12 }]}>
                <View style={[styles.grow, styles.stack]}>
                    <Text style={styles.small}>Duración</Text>
                    <Text style={styles.label}>{time(horas)}</Text>
                </View>
                <View style={[styles.grow, styles.stack]}>
                    <Text style={styles.small}>Ganancia al realizarlo</Text>
                    <Text style={styles.label}>{credits(horas)}</Text>
                </View>
            </View>
            <Text style={styles.muted}>{servicio.descripcion}</Text>
            <View style={styles.stack}>
                <Text style={styles.label}>Disponibilidad</Text>
                <Text style={styles.small}>{cameraAvailability}</Text>
            </View>
            {mensaje ? <Text style={styles.accent}>{mensaje}</Text> : null}
            <Pressable accessibilityRole="button" onPress={() => onOpen('editService', { servicio })} style={styles.action}>
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>Editar servicio</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onOpen('receivedRequests')} style={[styles.action, styles.outline]}>
                <Text style={[styles.actionText, styles.outlineText]}>Ver solicitudes</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={toggleEstado}>
                <Text style={[styles.accent, local.link]}>
                    {servicio.estado === 'Publicado' ? 'Pausar publicación' : 'Publicar servicio'}
                </Text>
            </Pressable>
            <Pressable
                accessibilityRole="button"
                onPress={confirmarEliminar}
                style={[styles.row, { justifyContent: 'center' }]}
            >
                <Image source={icons.trash} accessible={false} />
                <Text style={[styles.small, local.delete]}>Eliminar servicio</Text>
            </Pressable>
        </UserLayout>
    );
}

const local = StyleSheet.create({
    banner: { width: '100%', height: 96, borderRadius: 20 },
    link: { textAlign: 'center', paddingVertical: 8 },
    delete: { textDecorationLine: 'underline', paddingVertical: 8, color: '#dc2626' },
});
