import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { styles, colors } from '../styles';
import { obtenerSolicitud } from '../../../repositories/solicitudesRepository';

export default function RequestDetailScreen({ idSolicitud }) {
  const [solicitud, setSolicitud] = useState(null);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    if (idSolicitud) obtenerSolicitud(idSolicitud).then(row => { if (activo) setSolicitud(row); })
      .catch(error => console.error('Error al consultar solicitud:', error))
      .finally(() => { if (activo) setCargando(false); });
    else setCargando(false);
    return () => { activo = false; };
  }, [idSolicitud]);
  return <UserLayout>
    {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : solicitud ? <>
      <Text style={styles.muted}>Solicitud #{solicitud.id_solicitud}</Text>
      <View style={[styles.badge, { backgroundColor: solicitud.estado === 'Aceptada' ? colors.mint : solicitud.estado === 'Rechazada' ? colors.background : colors.sand }]}><Text style={styles.badgeText}>{solicitud.estado}</Text></View>
      <View style={[styles.card, styles.padded]}><Text style={styles.caption}>{solicitud.servicio_titulo}</Text><Text style={styles.body}>Proveedor: {solicitud.proveedor}</Text><Text style={styles.body}>Solicitante: {solicitud.solicitante}</Text><Text style={styles.credit}>{solicitud.horas_solicitadas} horas · {solicitud.modalidad}</Text></View>
      <View style={[styles.card, styles.padded]}><Text style={styles.label}>Mensaje</Text><Text style={styles.muted}>{solicitud.mensaje || 'Sin mensaje.'}</Text></View>
      <Text style={styles.small}>Fecha: {String(solicitud.fecha_solicitud).slice(0, 16)}</Text>
      {solicitud.estado === 'Aceptada' ? <Text style={styles.muted}>Se creó un intercambio. Los créditos se registrarán cuando ambas personas confirmen que se realizó.</Text> : null}
      {solicitud.estado === 'Rechazada' ? <Text style={styles.muted}>La solicitud fue rechazada. No se descontaron créditos.</Text> : null}
    </> : <Text style={styles.muted}>No se recibió una solicitud válida. Regresa a Mis solicitudes y selecciona un registro.</Text>}
  </UserLayout>;
}
