import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { credits, time } from '../services';
import { styles } from '../styles';
import {
    agregarFavorito,
    esFavorito,
    quitarFavorito,
} from '../../../repositories/serviciosRepository';

export default function ViewServiceScreen({
    saved = false,
    service = null,
    from,
    category,
    onBack,
    onOpen,
    currentUser,
}) {
    const backTo = from || (saved ? 'favorites' : 'explore');
    const idUsuario = currentUser?.id_usuario;
    const idServicio = service?.id_servicio;
    const [favorito, setFavorito] = useState(saved);

    useEffect(() => {
        if (idServicio && idUsuario) {
            esFavorito(idUsuario, idServicio).then(setFavorito).catch((error) => console.error('Error al consultar favorito:', error));
        }
    }, [idUsuario, idServicio]);

    const toggleFavorito = async () => {
        if (!idServicio || !idUsuario) { Alert.alert('Favoritos', 'Inicia sesión para guardar servicios.'); return; }
        if (favorito) {
            await quitarFavorito(idUsuario, idServicio);
            setFavorito(false);
            Alert.alert('Favoritos', 'Servicio quitado de tus favoritos.');
        } else {
            await agregarFavorito(idUsuario, idServicio);
            setFavorito(true);
            Alert.alert('Favoritos', 'Servicio guardado en tus favoritos.');
        }
    };

    if (!service) {
        return <UserLayout><Text style={styles.muted}>No se encontró el servicio seleccionado. Regresa a Explorar y elige un servicio disponible.</Text></UserLayout>;
    }

    const horas = Number(service.hours || service.duracion_estimada) || 1;
    const titulo = service.name || service.titulo;
    const categoria = service.category || service.categoria_nombre;
    const proveedor = service.person || service.proveedor;
    const modalidad = service.mode || service.modalidad || 'Virtual';
    const descripcion = service.description || service.descripcion;
    const esPropio = idServicio && service.id_usuario === idUsuario;

    const facts = [
        ['Duración', time(horas)],
        ['Costo', credits(horas)],
        ['Modalidad', modalidad],
    ];

    return (
        <UserLayout contentStyle={{ gap: 10 }}>
            <View style={styles.between}>
                <Pressable accessibilityRole="button" accessibilityLabel="Volver" hitSlop={12}
                    onPress={() => onBack(backTo, { category })}>
                    <Image source={icons.back} accessible={false} />
                </Pressable>
                <Text accessibilityRole="header" style={styles.label}>{favorito ? 'Servicio guardado' : 'Ver servicio'}</Text>
                <Pressable accessibilityRole="button" onPress={toggleFavorito} hitSlop={10}>
                    <Image source={favorito ? icons.saved : icons.heart} accessible={false} />
                </Pressable>
            </View>
            <Image source={service.banner || service.photo} accessible={false} style={local.banner} />
            <View style={styles.stack}>
                <Text style={styles.accent}>{categoria}</Text>
                <Text style={styles.heading}>{titulo}</Text>
            </View>
            <View style={styles.row}>
                {service.avatar && <Image source={service.avatar} accessible={false} style={local.avatar} />}
                <View style={styles.grow}>
                    <Text style={styles.label}>{proveedor}</Text>
                    <Text style={styles.small}>Participante de Banco de Tiempo</Text>
                </View>
                <Image source={icons.verified} accessible={false} />
            </View>
            <View style={styles.stack}>
                <Text style={styles.body}>Lo que aprenderás</Text>
                <Text style={styles.muted}>{descripcion}</Text>
            </View>
            <View style={[styles.panel, styles.row, { padding: 12 }]}>
                {facts.map(([label, value]) => (
                    <View key={label} style={styles.grow}>
                        <Text style={styles.small}>{label}</Text>
                        <Text style={styles.label}>{value}</Text>
                    </View>
                ))}
            </View>
            {esPropio ? (
                <Pressable accessibilityRole="button" style={styles.action} onPress={() => onOpen('manageService', { idServicio })}>
                    <Text style={styles.actionText}>Administrar servicio</Text>
                </Pressable>
            ) : (
                <>
                    <View style={styles.notice}>
                        <Text style={[styles.accent, { textAlign: 'center' }]}>{time(horas)} = {credits(horas)}</Text>
                        <Text style={styles.small}>Esta solicitud requiere aprobación. Tus créditos se descontarán al confirmar el intercambio.</Text>
                    </View>
                    <Pressable accessibilityRole="button" style={styles.action}
                        onPress={() => onOpen('createRequest', { service, backTo: favorito ? 'savedService' : 'viewService', from, category })}>
                        <Image source={icons.arrow} accessible={false} />
                        <Text style={styles.actionText}>Solicitar servicio</Text>
                    </Pressable>
                </>
            )}
            {favorito && (
                <Pressable
                    accessibilityRole="button"
                    onPress={toggleFavorito}
                    style={[styles.action, styles.outline]}
                >
                    <Text style={[styles.actionText, styles.outlineText]}>Quitar de favoritos</Text>
                </Pressable>
            )}
        </UserLayout>
    );
}

const local = StyleSheet.create({
    banner: { width: '100%', height: 130, borderRadius: 20 },
    avatar: { width: 40, height: 40, borderRadius: 20 },
});
