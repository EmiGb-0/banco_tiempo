import { useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { credits, time } from '../services';
import { colors, styles } from '../styles';
import { crearSolicitud } from '../../../repositories/solicitudesRepository';

export default function CreateRequestScreen({
    service = null,
    backTo = 'requests',
    from,
    category,
    onBack,
    onOpen,
    currentUser,
}) {
    const [mensaje, setMensaje] = useState('');
    const [guardando, setGuardando] = useState(false);

    const horas = Number(service?.hours || service?.duracion_estimada) || 1;
    const titulo = service?.name || service?.titulo || 'Servicio';
    const categoria = service?.category || service?.categoria_nombre || '';
    const proveedor = service?.person || service?.proveedor || 'Proveedor';

    const enviarSolicitud = async () => {
        if (!service?.id_servicio || !currentUser?.id_usuario) { Alert.alert('No se pudo continuar', 'Falta el servicio o la sesión del usuario.'); return; }
        setGuardando(true);
        try {
            await crearSolicitud({
                id_servicio: service.id_servicio,
                id_solicitante: currentUser?.id_usuario,
                horas_solicitadas: horas,
                mensaje,
            });
            Alert.alert('Solicitud enviada', 'Tu solicitud se envió correctamente.');
            onOpen('requestSent', { service });
        } catch (e) {
            Alert.alert('Error', e?.message || 'No se pudo enviar la solicitud.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <UserLayout>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack(backTo, { service, from, category })} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>{backTo === 'requests' ? 'Mis solicitudes' : 'Ver servicio'}</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>Solicitar servicio</Text>
            <Text style={styles.muted}>Envía tu propuesta para el intercambio.</Text>
            <View style={[styles.card, styles.photoCard]}>
                {service?.photo ? <Image source={service.photo} accessible={false} style={styles.cardPhoto} /> : null}
                <View style={styles.cardContent}>
                    <Text style={styles.caption}>{categoria}</Text>
                    <Text style={styles.body}>{titulo}</Text>
                    <Text style={styles.small}>{proveedor}</Text>
                    <Text style={styles.credit}>{time(horas)} · {credits(horas)}</Text>
                </View>
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Mensaje para {proveedor.split(' ')[0]} · opcional</Text>
                <TextInput
                    style={[styles.field, styles.multiline, { color: colors.text }]}
                    placeholder="Cuéntale qué te gustaría aprender…"
                    placeholderTextColor={colors.muted}
                    value={mensaje}
                    onChangeText={setMensaje}
                    multiline
                />
            </View>
            <View style={styles.notice}>
                <Text style={styles.accent}>{time(horas)} = {credits(horas)}</Text>
                <Text style={styles.small}>Tus créditos se descontarán al confirmar el intercambio.</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={enviarSolicitud} disabled={guardando} style={styles.action}>
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>{guardando ? 'Enviando...' : 'Enviar solicitud'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onOpen(backTo, { service, from, category })} style={[styles.action, styles.outline]}>
                <Text style={[styles.actionText, styles.outlineText]}>Cancelar</Text>
            </Pressable>
        </UserLayout>
    );
}
