import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { styles, colors } from '../styles';
import { obtenerSaldoCreditos, obtenerMovimientosCreditos } from '../../../repositories/creditosRepository';
import { obtenerServiciosOfrecidos, obtenerServiciosTomados } from '../../../repositories/serviciosRepository';

export default function ActivityScreen({ report = false, onOpen, currentUser }) {
  const [saldo, setSaldo] = useState(0);
  const [ofrecidos, setOfrecidos] = useState([]);
  const [tomados, setTomados] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const id = currentUser?.id_usuario;
        const [s, o, t, m] = await Promise.all([obtenerSaldoCreditos(id), obtenerServiciosOfrecidos(id), obtenerServiciosTomados(id), obtenerMovimientosCreditos(id)]);
        if (activo) { setSaldo(s); setOfrecidos(o); setTomados(t); setMovimientos(m); }
      } catch (error) { console.error('Error al cargar actividad:', error); }
      finally { if (activo) setCargando(false); }
    }
    cargar(); return () => { activo = false; };
  }, [currentUser?.id_usuario]);
  const ganados = movimientos.filter(m => m.tipo_movimiento === 'Credito').reduce((sum, m) => sum + Number(m.cantidad), 0);
  const usados = movimientos.filter(m => m.tipo_movimiento === 'Debito').reduce((sum, m) => sum + Number(m.cantidad), 0);
  return <UserLayout>
    <Text style={styles.muted}>Resumen de tu actividad en Banco de Tiempo.</Text>
    {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : report ? <View style={[styles.panel, styles.row, styles.padded]}>
      <View style={styles.grow}><Text style={styles.small}>Créditos ganados</Text><Text style={styles.heading}>+{Math.round(ganados)}</Text></View>
      <View style={styles.grow}><Text style={styles.small}>Créditos usados</Text><Text style={styles.heading}>−{Math.round(usados)}</Text></View>
    </View> : <>
      <Pressable onPress={() => onOpen('userCredits')} style={styles.balance}><View style={styles.between}><Text style={[styles.body, styles.white, styles.grow]}>Tus créditos disponibles</Text><Image source={icons.clockWhite} accessible={false} /></View><Text style={styles.amount}>{Math.round(saldo)} <Text style={[styles.body, styles.white]}>créditos de tiempo</Text></Text></Pressable>
      <View style={styles.row}>
        <View style={[styles.card, styles.grow, styles.padded]}><Text style={styles.heading}>{ofrecidos.length}</Text><Text style={styles.small}>Servicios ofrecidos</Text></View>
        <View style={[styles.card, styles.grow, styles.padded]}><Text style={styles.heading}>{tomados.length}</Text><Text style={styles.small}>Servicios solicitados</Text></View>
      </View>
    </>}
    <View style={[styles.card, styles.padded]}><Text style={styles.label}>Actividad reciente</Text>
      {movimientos.slice(0, 5).map((m, index) => <View key={`${m.origen}-${m.id}`} style={[styles.between, { paddingVertical: 8 }]}><View style={styles.grow}><Text style={styles.body}>{m.servicio || m.descripcion}</Text><Text style={styles.small}>{String(m.fecha).slice(0, 10)}</Text></View><Text style={styles.accent}>{m.tipo_movimiento === 'Credito' ? '+' : '−'}{Math.round(Number(m.cantidad))}</Text></View>)}
      {!movimientos.length ? <Text style={styles.muted}>Todavía no hay movimientos registrados.</Text> : null}
    </View>
    {!report ? <Pressable onPress={() => onOpen('userReport')} style={[styles.action, styles.outline]}><Text style={[styles.actionText, styles.outlineText]}>Ver reporte personal</Text></Pressable> : null}
  </UserLayout>;
}
