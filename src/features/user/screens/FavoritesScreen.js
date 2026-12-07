import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { credits } from '../services';
import { colors, styles } from '../styles';
import { obtenerFavoritos } from '../../../repositories/serviciosRepository';

const fotosPool = [photos.excel, photos.garden, photos.english, photos.camera];

export default function FavoritesScreen({ onOpen, currentUser }) {
    const [favorites, setFavorites] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        obtenerFavoritos(currentUser?.id_usuario || 2)
            .then((lista) =>
                setFavorites(
                    lista.map((s, idx) => ({
                        ...s,
                        name: s.titulo,
                        category: s.categoria_nombre,
                        person: s.proveedor,
                        hours: Number(s.duracion_estimada) || 1,
                        mode: s.modalidad,
                        description: s.descripcion,
                        photo: fotosPool[idx % fotosPool.length],
                    }))
                )
            )
            .catch(() => {})
            .finally(() => setCargando(false));
    }, [currentUser]);

    return (
        <UserLayout contentStyle={{ gap: 16 }}>
            <View style={styles.between}>
                <Text accessibilityRole="header" style={styles.title}>Tus favoritos</Text>
                <Image source={icons.heart} accessible={false} />
            </View>
            <View style={styles.between}>
                <Text style={styles.label}>{favorites.length} servicios guardados</Text>
                <Text style={styles.small}>Más recientes</Text>
            </View>
            {cargando ? (
                <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 20 }} />
            ) : favorites.length > 0 ? (
                favorites.map((service) => (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={service.name}
                        onPress={() => onOpen('savedService', { service })}
                        key={service.id_servicio}
                        style={[styles.card, styles.photoCard, local.tall]}
                    >
                        <Image source={service.photo} accessible={false} style={styles.cardPhoto} />
                        <View style={styles.cardContent}>
                            <Text style={styles.caption}>{service.category}</Text>
                            <Text style={styles.body}>{service.name}</Text>
                            <Text style={styles.small}>{service.person}</Text>
                            <View style={styles.between}>
                                <Text style={[styles.credit, styles.grow]}>{service.hours} h · {credits(service.hours)}</Text>
                                <Image source={icons.saved} accessible={false} />
                            </View>
                        </View>
                    </Pressable>
                ))
            ) : (
                <Text style={styles.muted}>Aún no tienes servicios guardados en favoritos.</Text>
            )}
        </UserLayout>
    );
}

const local = StyleSheet.create({ tall: { minHeight: 142 } });
