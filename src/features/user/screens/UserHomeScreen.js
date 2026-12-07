import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { credits } from '../services';
import { colors, styles } from '../styles';
import { obtenerCategoriasActivas } from '../../../repositories/categoriasRepository';
import { obtenerServiciosPublicados } from '../../../repositories/serviciosRepository';
import { obtenerSaldoCreditos } from '../../../repositories/creditosRepository';

const fotosPool = [photos.excel, photos.garden, photos.english, photos.camera];

function mapearServicio(s, index) {
    return {
        ...s,
        name: s.titulo,
        category: s.categoria_nombre,
        person: s.proveedor,
        hours: Number(s.duracion_estimada) || 1,
        mode: s.modalidad,
        description: s.descripcion,
        availability: 'A convenir',
        photo: fotosPool[index % fotosPool.length],
    };
}

export default function UserHomeScreen({ onOpen, currentUser }) {
    const [busqueda, setBusqueda] = useState('');
    const [categoriaActiva, setCategoriaActiva] = useState('Todos');
    const [categorias, setCategorias] = useState(['Todos']);
    const [servicios, setServicios] = useState([]);
    const [saldo, setSaldo] = useState(0);

    useEffect(() => {
        obtenerSaldoCreditos(currentUser?.id_usuario).then(setSaldo).catch((error) => console.error('Error al cargar saldo:', error));
    }, [currentUser?.id_usuario]);

    useEffect(() => {
        obtenerCategoriasActivas('')
            .then((cats) => {
                const activas = cats.map((c) => c.nombre);
                setCategorias(['Todos', ...activas]);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        obtenerServiciosPublicados(categoriaActiva, busqueda)
            .then((lista) => setServicios(lista.map(mapearServicio)))
            .catch(() => {});
    }, [categoriaActiva, busqueda]);

    const primerNombre = currentUser?.nombre || 'Alex';

    return (
        <UserLayout>
            <View style={styles.row}>
                <Image source={photos.alexHome} accessible={false} style={local.avatar} />
                <View style={styles.grow}>
                    <Text accessibilityRole="header" style={styles.heading}>Hola, {primerNombre}</Text>
                    <Text style={styles.small}>¿Qué te gustaría aprender hoy?</Text>
                </View>
                <Image source={icons.bell} accessible={false} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={'Mis créditos'} onPress={() => onOpen('userCredits')} style={styles.balance}>
                <View style={styles.between}>
                    <Text style={[styles.body, styles.white, styles.grow]}>Tus créditos disponibles</Text>
                    <Image source={icons.clockWhite} accessible={false} />
                </View>
                <Text style={styles.amount}>{Math.round(saldo)} <Text style={[styles.body, styles.white]}>créditos de tiempo</Text></Text>
            </Pressable>
            <View style={styles.field}>
                <Image source={icons.search} accessible={false} />
                <TextInput
                    style={[styles.grow, { color: colors.text }]}
                    placeholder="Busca un talento o servicio"
                    placeholderTextColor={colors.muted}
                    value={busqueda}
                    onChangeText={setBusqueda}
                />
            </View>
            <View style={styles.wrap}>
                {categorias.map((label) => {
                    const selected = label === categoriaActiva;
                    return (
                        <Pressable
                            key={label}
                            onPress={() => setCategoriaActiva(label)}
                            style={[styles.chip, selected && styles.selected]}
                        >
                            <Text style={[styles.small, selected && styles.white]}>{label}</Text>
                        </Pressable>
                    );
                })}
            </View>
            <View style={styles.between}>
                <Text style={styles.section}>Recomendados</Text>
                <Pressable accessibilityRole="button" onPress={() => onOpen('explore')} style={styles.link}>
                    <Text style={styles.accent}>Ver todos</Text>
                </Pressable>
            </View>
            {servicios.slice(0, 4).map((service) => (
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={service.name}
                    onPress={() => onOpen('viewService', { service, from: 'userHome' })}
                    key={service.id_servicio}
                    style={[styles.card, styles.photoCard, local.tall]}
                >
                    <Image source={service.photo} accessible={false} style={styles.cardPhoto} />
                    <View style={styles.cardContent}>
                        <Text style={styles.caption}>{service.category}</Text>
                        <Text style={styles.body}>{service.name}</Text>
                        <Text style={styles.small}>{service.person}</Text>
                        <Text style={styles.credit}>{service.hours} h · {credits(service.hours)}</Text>
                    </View>
                </Pressable>
            ))}
        </UserLayout>
    );
}

const local = StyleSheet.create({
    avatar: { width: 44, height: 44, borderRadius: 22 },
    tall: { minHeight: 142 },
});
