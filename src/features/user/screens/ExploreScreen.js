import { useEffect, useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { credits, time } from '../services';
import { colors, styles } from '../styles';
import { obtenerCategorias } from '../../../repositories/categoriasRepository';
import { obtenerServiciosPublicados } from '../../../repositories/serviciosRepository';

const fotosPool = [photos.excel, photos.english, photos.garden, photos.camera];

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

export default function ExploreScreen({ onOpen }) {
    const [busqueda, setBusqueda] = useState('');
    const [categoriaActiva, setCategoriaActiva] = useState('Todos');
    const [categorias, setCategorias] = useState(['Todos']);
    const [servicios, setServicios] = useState([]);

    useEffect(() => {
        obtenerCategorias('')
            .then((cats) => {
                const activas = cats.filter((c) => c.estado === 'Activa').map((c) => c.nombre);
                setCategorias(['Todos', ...activas]);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        obtenerServiciosPublicados(categoriaActiva, busqueda)
            .then((lista) => setServicios(lista.map(mapearServicio)))
            .catch(() => {});
    }, [categoriaActiva, busqueda]);

    return (
        <UserLayout>
            <View style={styles.between}>
                <Text accessibilityRole="header" style={styles.title}>Explorar</Text>
                <Pressable accessibilityRole="button" onPress={() => onOpen('userCategories')} style={styles.link}>
                    <Text style={styles.accent}>Categorías</Text>
                </Pressable>
            </View>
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
                <Text style={styles.label}>{servicios.length} servicios</Text>
                <Text style={styles.small}>Disponibles</Text>
            </View>
            <View style={styles.list}>
                {servicios.map((service) => (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={service.name}
                        onPress={() => onOpen('viewService', { service })}
                        key={service.id_servicio}
                        style={[styles.card, styles.photoCard]}
                    >
                        <Image source={service.photo} accessible={false} style={styles.cardPhoto} />
                        <View style={styles.cardContent}>
                            <Text style={styles.caption}>{service.category}</Text>
                            <Text style={styles.body}>{service.name}</Text>
                            <Text style={styles.small}>{service.person}</Text>
                            <Text style={[styles.credit, styles.grow]}>
                                {time(service.hours)} · {credits(service.hours)}
                            </Text>
                        </View>
                    </Pressable>
                ))}
            </View>
        </UserLayout>
    );
}
