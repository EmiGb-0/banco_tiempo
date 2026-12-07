import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { styles, colors } from '../styles';
import { obtenerServiciosTomados } from '../../../repositories/serviciosRepository';

export default function TakenServicesScreen({ onOpen, currentUser }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    obtenerServiciosTomados(currentUser?.id_usuario).then((rows) => { if (activo) setLista(rows); })
      .catch((error) => console.error('Error al cargar servicios tomados:', error))
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [currentUser?.id_usuario]);
  return <UserLayout>
    <View style={styles.wrap}>{['Tomados', 'Ofrecidos'].map((label) => <Pressable key={label} onPress={() => onOpen(label === 'Tomados' ? 'takenServices' : 'offeredServices')} style={[styles.chip, label === 'Tomados' && styles.selected]}><Text style={[styles.small, label === 'Tomados' && styles.white]}>{label}</Text></Pressable>)}</View>
    {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : lista.length ? lista.map((item) => {
      const estado = item.estado_intercambio || item.estado_solicitud;
      return <View key={item.id_solicitud} style={styles.list}>
        <Pressable onPress={() => item.id_intercambio ? onOpen('exchangeDetail', { idIntercambio: item.id_intercambio }) : onOpen('requestPending', { idSolicitud: item.id_solicitud })} style={[styles.card, styles.padded]}>
          <Text style={styles.caption}>Solicitud #{item.id_solicitud} · {String(item.fecha_solicitud).slice(0, 10)}</Text>
          <Text style={styles.body}>{item.titulo}</Text><Text style={styles.small}>Proveedor: {item.proveedor}</Text>
          <Text style={styles.credit}>{item.horas_solicitadas} horas · {item.modalidad}</Text>
          <View style={[styles.badge, { backgroundColor: estado === 'Completado' ? colors.mint : colors.sand }]}><Text style={styles.badgeText}>{estado}</Text></View>
        </Pressable>
        {item.estado_intercambio === 'Completado' ? <Pressable onPress={() => onOpen('rateExchange', { idIntercambio: item.id_intercambio })} style={[styles.action, styles.outline]}><Text style={[styles.actionText, styles.outlineText]}>Calificar intercambio</Text></Pressable> : null}
      </View>;
    }) : <Text style={styles.muted}>Todavía no has solicitado servicios.</Text>}
  </UserLayout>;
}
