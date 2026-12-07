import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { colors, styles } from '../styles';
import { obtenerSolicitudesEnviadas } from '../../../repositories/solicitudesRepository';

const detailByEstado = {
    Pendiente: { screen: 'requestPending', icon: icons.clockSmall, color: colors.sand },
    Aceptada: { screen: 'requestAccepted', icon: icons.accepted, color: colors.mint },
    Rechazada: { screen: 'requestRejected', icon: icons.rejected, color: colors.background },
};

export default function RequestsScreen({ onOpen, currentUser }) {
    const [lista, setLista] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        obtenerSolicitudesEnviadas(currentUser?.id_usuario)
            .then(setLista)
            .catch((error) => console.error('Error al cargar solicitudes:', error))
            .finally(() => setCargando(false));
    }, [currentUser?.id_usuario]);

    return (
        <UserLayout>
            <Text accessibilityRole="header" style={styles.title}>Mis solicitudes</Text>
            <Text style={styles.muted}>Solicitudes enviadas para intercambiar servicios.</Text>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : lista.length === 0 ? (
                <Text style={styles.muted}>Todavía no has enviado solicitudes.</Text>
            ) : lista.map((sol) => {
                const meta = detailByEstado[sol.estado] || detailByEstado.Pendiente;
                return (
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => onOpen(meta.screen, { idSolicitud: sol.id_solicitud })}
                        key={sol.id_solicitud}
                        style={[styles.card, styles.padded]}
                    >
                        <Text style={styles.caption}>S-{sol.id_solicitud} · {sol.categoria_nombre}</Text>
                        <Text style={styles.body}>{sol.servicio_titulo}</Text>
                        <Text style={styles.small}>
                            {sol.proveedor} · {String(sol.fecha_solicitud).slice(0, 10)}
                        </Text>
                        {sol.mensaje ? <Text style={styles.muted}>{sol.mensaje}</Text> : null}
                        <View style={[styles.badge, { backgroundColor: meta.color }]}>
                            <Image source={meta.icon} accessible={false} />
                            <Text style={styles.badgeText}>{sol.estado}</Text>
                        </View>
                    </Pressable>
                );
            })}
            <Pressable accessibilityRole="button" onPress={() => onOpen('explore')} style={styles.action}>
                <Image source={icons.plus} accessible={false} />
                <Text style={styles.actionText}>Explorar servicios</Text>
            </Pressable>
        </UserLayout>
    );
}
