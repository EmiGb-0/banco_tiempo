import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { styles } from '../styles';
import { obtenerCalificaciones } from '../../../repositories/calificacionesRepository';

export default function ReviewsScreen({ currentUser }) {
    const [lista, setLista] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        async function cargar() {
            try {
                const datos = await obtenerCalificaciones(currentUser?.id_usuario);
                setLista(datos);
            } catch (error) {
                console.error('Error al cargar calificaciones:', error);
            } finally {
                setCargando(false);
            }
        }
        cargar();
    }, [currentUser?.id_usuario]);

    return (
        <UserLayout>
            <Text style={styles.muted}>Valoraciones de intercambios completados.</Text>

            {cargando ? (
                <ActivityIndicator size="large" color="#16805f" style={{ marginTop: 24 }} />
            ) : (
                <View style={styles.list}>
                    {lista.length === 0 ? <Text style={styles.muted}>Aún no tienes calificaciones.</Text> : lista.map((item) => (
                        <View key={item.id_calificacion} style={[styles.card, styles.padded]}>
                            <View style={styles.between}>
                                <Text style={[styles.label, styles.grow]}>{item.servicio}</Text>
                                <View style={styles.row}>
                                    <Image source={icons.rating} accessible={false} />
                                    <Text style={styles.label}>{item.puntuacion}/5</Text>
                                </View>
                            </View>
                            <Text style={styles.small}>
                                {item.evaluador} → {item.evaluado} · {String(item.fecha).slice(0, 10)}
                            </Text>
                            {item.comentario ? <Text style={styles.body}>{item.comentario}</Text> : null}
                        </View>
                    ))}
                </View>
            )}
        </UserLayout>
    );
}
