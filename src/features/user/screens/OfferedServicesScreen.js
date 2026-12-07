import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { styles, colors } from '../styles';
import { obtenerServiciosOfrecidos } from '../../../repositories/serviciosRepository';

export default function OfferedServicesScreen({ onOpen, currentUser }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    obtenerServiciosOfrecidos(currentUser?.id_usuario).then((rows) => { if (activo) setLista(rows); })
      .catch((error) => console.error('Error al cargar servicios ofrecidos:', error))
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [currentUser?.id_usuario]);
  return <UserLayout>
    <View style={styles.wrap}>{['Tomados', 'Ofrecidos'].map((label) => <Pressable key={label} onPress={() => onOpen(label === 'Ofrecidos' ? 'offeredServices' : 'takenServices')} style={[styles.chip, label === 'Ofrecidos' && styles.selected]}><Text style={[styles.small, label === 'Ofrecidos' && styles.white]}>{label}</Text></Pressable>)}</View>
    {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : lista.length ? lista.map((item) => <View key={item.id_servicio} style={styles.list}>
      <Pressable onPress={() => onOpen('manageService', { idServicio: item.id_servicio })} style={[styles.card, styles.padded]}>
        <Text style={styles.caption}>{String(item.fecha_publicacion).slice(0, 10)} · {item.categoria_nombre}</Text>
        <Text style={styles.body}>{item.titulo}</Text><Text style={styles.small}>{item.descripcion}</Text>
        <Text style={styles.credit}>{item.duracion_estimada} créditos · {item.modalidad}</Text>
        <Text style={styles.small}>{item.total_solicitudes} solicitudes · {item.estado}</Text>
      </Pressable>
    </View>) : <Text style={styles.muted}>Aún no has publicado servicios.</Text>}
  </UserLayout>;
}
