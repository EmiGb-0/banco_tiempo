import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { colors, styles } from '../styles';
import {
    eliminarHabilidadUsuario,
    obtenerHabilidadesUsuario,
} from '../../../repositories/habilidadesRepository';

export const skills = [
    { name: 'Fotografía móvil', category: 'Creatividad', level: 'Intermedio', description: 'Composición y retratos con luz natural.' },
    { name: 'Edición de imágenes', category: 'Creatividad', level: 'Intermedio', description: 'Ajustes de color y retoque con Photoshop.' },
    { name: 'Reparación de computadoras', category: 'Tecnología', level: 'Básico', description: 'Mantenimiento preventivo y diagnóstico inicial.' },
];

export default function SkillsScreen({ onBack, onOpen, currentUser }) {
    const [lista, setLista] = useState([]);
    const [cargando, setCargando] = useState(true);
    const idUsuario = currentUser?.id_usuario || 2;

    const cargar = () => {
        obtenerHabilidadesUsuario(idUsuario)
            .then(setLista)
            .catch(() => {})
            .finally(() => setCargando(false));
    };

    useEffect(() => {
        cargar();
    }, [idUsuario]);

    const confirmarEliminar = (hab) => {
        const texto = `¿Eliminar la habilidad "${hab.nombre}"?`;
        const borrar = async () => {
            await eliminarHabilidadUsuario(idUsuario, hab.id_habilidad);
            cargar();
        };
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined' && window.confirm(texto)) borrar();
            return;
        }
        Alert.alert('Eliminar habilidad', texto, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Eliminar', style: 'destructive', onPress: borrar },
        ]);
    };

    return (
        <UserLayout>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack('profile')} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Mi perfil</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>Mis habilidades</Text>
            <Text style={styles.muted}>Talentos que puedes compartir en tus servicios.</Text>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : lista.map((hab) => (
                <View key={hab.id_habilidad} style={[styles.card, styles.padded]}>
                    <Text style={styles.caption}>{hab.categoria_nombre}</Text>
                    <Text style={styles.label}>{hab.nombre}</Text>
                    <Text style={styles.small}>{hab.descripcion}</Text>
                    <View style={styles.wrap}>
                        <View style={styles.badge}><Text style={styles.badgeText}>{hab.nivel}</Text></View>
                        <Pressable accessibilityRole="button" onPress={() => onOpen('editSkill', { skill: hab })} style={styles.link}>
                            <Text style={styles.accent}>Editar</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" onPress={() => confirmarEliminar(hab)} style={styles.row}>
                            <Image source={icons.trash} accessible={false} />
                            <Text style={styles.small}>Eliminar</Text>
                        </Pressable>
                    </View>
                </View>
            ))}
            <Pressable accessibilityRole="button" onPress={() => onOpen('addSkill')} style={styles.action}>
                <Image source={icons.plus} accessible={false} />
                <Text style={styles.actionText}>Registrar habilidad</Text>
            </Pressable>
        </UserLayout>
    );
}
