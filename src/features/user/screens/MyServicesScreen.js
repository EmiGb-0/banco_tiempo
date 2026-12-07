import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { credits, time } from '../services';
import { colors, styles } from '../styles';
import { obtenerServiciosPorUsuario } from '../../../repositories/serviciosRepository';

const fotosPool = [photos.camera, photos.excel, photos.garden, photos.english];

export default function MyServicesScreen({ onOpen, currentUser }) {
    const [filtro, setFiltro] = useState('Todos');
    const [servicios, setServicios] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        obtenerServiciosPorUsuario(currentUser?.id_usuario || 2)
            .then(setServicios)
            .catch(() => {})
            .finally(() => setCargando(false));
    }, [currentUser]);

    const filtrados = servicios.filter((s) => {
        if (filtro === 'Publicados') return s.estado === 'Publicado';
        if (filtro === 'Pausados') return s.estado === 'Pausado';
        return true;
    });

    return (
        <UserLayout>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onOpen('profile')} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Mi perfil</Text>
            </Pressable>
            <View style={styles.stack}>
                <Text accessibilityRole="header" style={styles.title}>Mis servicios</Text>
                <Text style={styles.muted}>Gestiona tus servicios y solicitudes.</Text>
            </View>
            <View style={styles.wrap}>
                {['Todos', 'Publicados', 'Pausados'].map((label) => {
                    const sel = label === filtro;
                    return (
                        <Pressable
                            key={label}
                            onPress={() => setFiltro(label)}
                            style={[styles.chip, sel && styles.selected]}
                        >
                            <Text style={[styles.small, sel && styles.white]}>{label}</Text>
                        </Pressable>
                    );
                })}
            </View>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : filtrados.map((s, idx) => {
                const horas = Number(s.duracion_estimada) || 1;
                return (
                    <View key={s.id_servicio} style={styles.list}>
                        <View style={[styles.card, styles.photoCard]}>
                            <Image source={fotosPool[idx % fotosPool.length]} accessible={false} style={styles.cardPhoto} />
                            <View style={styles.cardContent}>
                                <Text style={styles.caption}>{s.categoria_nombre}</Text>
                                <Text style={styles.body}>{s.titulo}</Text>
                                <Text style={styles.credit}>{time(horas)} · {credits(horas)}</Text>
                            </View>
                        </View>
                        <View style={styles.between}>
                            <View style={[styles.badge, s.estado === 'Pausado' && { backgroundColor: colors.background }]}>
                                <Image source={s.estado === 'Pausado' ? icons.pause : icons.eye} accessible={false} />
                                <Text style={styles.badgeText}>{s.estado}</Text>
                            </View>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => onOpen('manageService', { idServicio: s.id_servicio })}
                                style={styles.link}
                            >
                                <Text style={styles.accent}>Administrar →</Text>
                            </Pressable>
                        </View>
                    </View>
                );
            })}
            <Pressable accessibilityRole="button" onPress={() => onOpen('createService')} style={styles.action}>
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>Crear nuevo servicio</Text>
            </Pressable>
        </UserLayout>
    );
}
