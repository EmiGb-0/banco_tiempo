import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { styles, colors } from '../styles';
import { obtenerIntercambio, confirmarIntercambio } from '../../../repositories/intercambiosRepository';

export default function ExchangeDetailScreen({ idIntercambio, currentUser, onOpen }) {
  const [intercambio, setIntercambio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const cargar = () => obtenerIntercambio(idIntercambio).then(setIntercambio).catch(error => console.error(error)).finally(() => setCargando(false));
  useEffect(() => { if (idIntercambio) cargar(); else setCargando(false); }, [idIntercambio]);
  const confirmar = async () => {
    setGuardando(true);
    try { await confirmarIntercambio(idIntercambio, currentUser?.id_usuario); await cargar(); }
    catch (error) { Alert.alert('Error', error?.message || 'No se pudo confirmar el intercambio.'); }
    finally { setGuardando(false); }
  };
  return <UserLayout>
    {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : intercambio ? <>
      <Text style={styles.muted}>Intercambio #{intercambio.id_intercambio}</Text>
      <View style={[styles.badge, { backgroundColor: intercambio.estado === 'Completado' ? colors.dark : colors.sand }]}><Text style={[styles.badgeText, intercambio.estado === 'Completado' && styles.white]}>{intercambio.estado}</Text></View>
      <View style={[styles.card, styles.padded]}><Text style={styles.body}>{intercambio.servicio_titulo}</Text><Text style={styles.small}>Proveedor: {intercambio.proveedor}</Text><Text style={styles.small}>Solicitante: {intercambio.solicitante}</Text><Text style={styles.credit}>{intercambio.horas_acordadas} horas · {intercambio.modalidad}</Text><Text style={styles.small}>Fecha programada: {intercambio.fecha_programada}</Text></View>
      <View style={[styles.card, styles.padded]}><Text style={styles.label}>Confirmaciones</Text><Text style={styles.small}>Solicitante: {intercambio.confirmado_solicitante ? 'Confirmado' : 'Pendiente'}</Text><Text style={styles.small}>Proveedor: {intercambio.confirmado_proveedor ? 'Confirmado' : 'Pendiente'}</Text></View>
      {intercambio.estado !== 'Completado' ? <Pressable disabled={guardando || (Number(currentUser?.id_usuario) !== Number(intercambio.id_solicitante) && Number(currentUser?.id_usuario) !== Number(intercambio.id_proveedor))} onPress={confirmar} style={styles.action}><Text style={styles.actionText}>{guardando ? 'Guardando...' : 'Confirmar que se realizó'}</Text></Pressable> : <Pressable onPress={() => onOpen('rateExchange', { idIntercambio })} style={[styles.action, styles.outline]}><Text style={[styles.actionText, styles.outlineText]}>Calificar intercambio</Text></Pressable>}
      {intercambio.estado !== 'Completado' ? <Text style={styles.muted}>Los créditos se registran automáticamente cuando ambas personas confirman.</Text> : null}
    </> : <Text style={styles.muted}>No se encontró el intercambio.</Text>}
  </UserLayout>;
}
