import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { styles, colors } from '../styles';
import { obtenerMovimientosCreditos, obtenerSaldoCreditos } from '../../../repositories/creditosRepository';

export default function CreditsScreen({ currentUser }) {
  const [saldo, setSaldo] = useState(0);
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [s, m] = await Promise.all([
          obtenerSaldoCreditos(currentUser?.id_usuario),
          obtenerMovimientosCreditos(currentUser?.id_usuario),
        ]);
        if (activo) { setSaldo(s); setMovimientos(m); }
      } catch (error) { console.error('Error al consultar créditos:', error); }
      finally { if (activo) setCargando(false); }
    }
    cargar();
    return () => { activo = false; };
  }, [currentUser?.id_usuario]);
  return (
    <UserLayout>
      <Text style={styles.muted}>Cada hora de intercambio equivale a un crédito.</Text>
      <View style={styles.balance}>
        <View style={styles.between}><Text style={[styles.body, styles.white, styles.grow]}>Tus créditos disponibles</Text><Image source={icons.clockWhite} accessible={false} /></View>
        <Text style={styles.amount}>{Math.round(saldo)} <Text style={[styles.body, styles.white]}>créditos de tiempo</Text></Text>
      </View>
      <Text style={styles.section}>Historial de movimientos</Text>
      {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : movimientos.length ? movimientos.map((m) => {
        const positivo = m.tipo_movimiento === 'Credito';
        return <View key={`${m.origen}-${m.id}`} style={[styles.card, styles.padded]}>
          <View style={styles.between}><Text style={[styles.label, styles.grow]}>{m.servicio || m.descripcion}</Text><Text style={styles.accent}>{positivo ? '+' : '−'}{Math.round(Number(m.cantidad))} cr</Text></View>
          <Text style={styles.small}>{String(m.fecha).slice(0, 16)} · {positivo ? 'Créditos recibidos' : 'Créditos utilizados'}</Text>
          {m.descripcion ? <Text style={styles.muted}>{m.descripcion}</Text> : null}
        </View>;
      }) : <Text style={styles.muted}>Todavía no tienes movimientos de créditos.</Text>}
    </UserLayout>
  );
}
