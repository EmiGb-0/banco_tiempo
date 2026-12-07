import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { camera, english, excel } from '../services';
import { colors, styles } from '../styles';
import { obtenerSolicitudesEnviadas } from '../../../repositories/solicitudesRepository';

export const requests = [
    {
        id: 'S-025', service: excel, person: excel.person, date: '8 oct 2026', time: '17:00–19:00',
        status: 'Pendiente de aprobación', icon: icons.clockSmall, color: colors.sand,
        message: 'Quiero aprender a organizar mis gastos en una hoja de cálculo.',
        note: 'Lucía revisará tu propuesta. Tus créditos aún no se han descontado.',
    },
    {
        id: 'S-024', service: camera, person: 'Ana Torres', date: '17 oct 2026', time: '12:00–14:00',
        status: 'Aceptado', icon: icons.accepted, color: colors.mint,
        message: 'Me interesa practicar retratos con luz natural.',
        note: 'El intercambio está programado para el horario indicado.',
    },
    {
        id: 'S-019', service: { name: 'Jardinería para principiantes', category: 'Hogar', hours: 2 },
        person: 'Ana Torres', date: '28 sep 2026', time: '16:00–18:00',
        status: 'Rechazado', icon: icons.rejected, color: colors.background,
        message: 'Quiero empezar con plantas que necesiten poco sol.',
        note: 'La solicitud fue rechazada. Tu saldo de créditos se mantiene.',
    },
    {
        id: 'S-020', service: english, person: english.person, date: '5 oct 2026', time: '18:00–19:00',
        status: 'Pendiente de aprobación', icon: icons.clockSmall, color: colors.sand,
        message: 'Quiero practicar una conversación cotidiana en inglés.',
        note: 'Sofía revisará tu propuesta. Tus créditos aún no se han descontado.',
    },
];

const detailByEstado = {
    Pendiente: { screen: 'requestPending', icon: icons.clockSmall, color: colors.sand },
    Aceptada: { screen: 'requestAccepted', icon: icons.accepted, color: colors.mint },
    Rechazada: { screen: 'requestRejected', icon: icons.rejected, color: colors.background },
};

export default function RequestsScreen({ onOpen, currentUser }) {
    const [lista, setLista] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        obtenerSolicitudesEnviadas(currentUser?.id_usuario || 2)
            .then(setLista)
            .catch(() => {})
            .finally(() => setCargando(false));
    }, [currentUser]);

    return (
        <UserLayout>
            <Text accessibilityRole="header" style={styles.title}>Mis solicitudes</Text>
            <Text style={styles.muted}>Solicitudes enviadas para intercambiar servicios.</Text>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : lista.map((sol) => {
                const meta = detailByEstado[sol.estado] || detailByEstado.Pendiente;
                return (
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => onOpen(meta.screen)}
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
