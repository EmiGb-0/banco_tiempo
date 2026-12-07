import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { colors, styles } from '../styles';
import {
    actualizarEstadoSolicitud,
    obtenerSolicitudesRecibidas,
} from '../../../repositories/solicitudesRepository';

export default function ReceivedRequestsScreen({ onOpen, currentUser }) {
    const [lista, setLista] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargar = () => {
        obtenerSolicitudesRecibidas(currentUser?.id_usuario)
            .then(setLista)
            .catch(() => {})
            .finally(() => setCargando(false));
    };

    useEffect(() => {
        cargar();
    }, [currentUser]);

    const responder = async (idSolicitud, nuevoEstado) => {
        try {
            await actualizarEstadoSolicitud(idSolicitud, nuevoEstado);
            Alert.alert('Solicitud actualizada', nuevoEstado === 'Aceptada' ? 'Se creó el intercambio. Coordina la fecha con el participante.' : 'La solicitud fue rechazada.');
            cargar();
        } catch (error) { Alert.alert('Error', error?.message || 'No se pudo actualizar la solicitud.'); }
    };

    return (
        <UserLayout contentStyle={styles.list}>
            <Pressable accessibilityRole="button" onPress={() => onOpen('manageService')} style={[styles.row, styles.link]}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Administrar servicio</Text>
            </Pressable>
            <View style={styles.stack}>
                <Text accessibilityRole="header" style={styles.title}>Solicitudes recibidas</Text>
                <Text style={styles.muted}>Gestiona las propuestas de tus servicios.</Text>
            </View>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : lista.length > 0 ? (
                lista.map((sol) => {
                    const aceptada = sol.estado === 'Aceptada';
                    const rechazada = sol.estado === 'Rechazada';
                    return (
                        <View key={sol.id_solicitud} style={[styles.card, { padding: 12, gap: 6 }]}>
                            <View style={styles.between}>
                                <Text style={[styles.label, styles.grow]}>{sol.solicitante}</Text>
                                <View style={[styles.badge, !aceptada && { backgroundColor: colors.sand }]}>
                                    <Image source={aceptada ? icons.accepted : icons.clockSmall} accessible={false} />
                                    <Text style={styles.badgeText}>{sol.estado}</Text>
                                </View>
                            </View>
                            <Text style={styles.body}>{sol.servicio_titulo}</Text>
                            <Text style={styles.small}>
                                {sol.horas_solicitadas} h · {String(sol.fecha_solicitud).slice(0, 10)}
                            </Text>
                            {sol.mensaje ? <Text style={styles.muted}>{sol.mensaje}</Text> : null}
                            {!aceptada && !rechazada && (
                                <View style={styles.row}>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => responder(sol.id_solicitud, 'Aceptada')}
                                        style={[styles.action, styles.grow]}
                                    >
                                        <Text style={styles.actionText}>Aceptar</Text>
                                    </Pressable>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => responder(sol.id_solicitud, 'Rechazada')}
                                        style={[styles.action, styles.outline, styles.grow]}
                                    >
                                        <Text style={[styles.actionText, styles.outlineText]}>Rechazar</Text>
                                    </Pressable>
                                </View>
                            )}
                        </View>
                    );
                })
            ) : (
                <Text style={styles.muted}>No tienes solicitudes recibidas por ahora.</Text>
            )}
        </UserLayout>
    );
}
