import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import AdminLayout from '../layouts/AdminLayout';

const colores = {
  primario: '#16805f',
  blanco: '#ffffff',
  texto: '#1f2937',
  secundario: '#64748b',
  borde: '#e2e8f0',
  fondoTarjeta: '#ffffff',
  rojo: '#b91c1c',
};

const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
const radio = { sm: 6, md: 10, lg: 14 };

function Tarjeta({ children, style }) {
  return <View style={[componentEstilos.tarjeta, style]}>{children}</View>;
}

function Seccion({ titulo, accion, onAccion, children }) {
  return (
    <View style={{ gap: espacio.sm }}>
      <View style={componentEstilos.seccionFila}>
        <Text style={componentEstilos.seccionTitulo}>{titulo}</Text>
        {accion ? (
          <Pressable onPress={onAccion}>
            <Text style={componentEstilos.seccionAccion}>{accion}</Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function StatCard({ etiqueta, valor, detalle }) {
  return (
    <View style={componentEstilos.stat}>
      <Text style={componentEstilos.statEtiqueta}>{etiqueta}</Text>
      <Text style={componentEstilos.statValor}>{valor}</Text>
      {detalle ? <Text style={componentEstilos.statDetalle}>{detalle}</Text> : null}
    </View>
  );
}

function FilaLista({ icono, titulo, subtitulo, derecha, ultima }) {
  return (
    <View style={[componentEstilos.filaLista, !ultima && componentEstilos.filaListaBorde]}>
      <View style={componentEstilos.filaIconoContenedor}>
        <Text style={componentEstilos.filaIcono}>{icono}</Text>
      </View>
      <View style={componentEstilos.filaInfo}>
        <Text style={componentEstilos.filaTitulo}>{titulo}</Text>
        <Text style={componentEstilos.filaSubtitulo}>{subtitulo}</Text>
      </View>
      {derecha ? <View style={componentEstilos.filaDerecha}>{derecha}</View> : null}
    </View>
  );
}

const MOVIMIENTOS_INICIALES = [
  { id: '1', usuario: 'Juan Carlos', concepto: 'Fotografía Profesional', creditos: '+2', positivo: true },
  { id: '2', usuario: 'Maria Cruz', concepto: 'Segurista industrial', creditos: '−2', positivo: false },
  { id: '3', usuario: 'Juan Ruiz', concepto: 'Reparación básica de Teléfonos', creditos: '+1', positivo: true },
  { id: '4', usuario: 'Lucero', concepto: 'Crédito de bienvenida', creditos: '+5', positivo: true },
];

export default function CreditsScreen() {
  const [totalCreditos, setTotalCreditos] = useState(4560);
  const [movimientos, setMovimientos] = useState(MOVIMIENTOS_INICIALES);
  const [verTodos, setVerTodos] = useState(false);
  const [mostrarAjuste, setMostrarAjuste] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState('');
  const [sumar, setSumar] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const aplicarAjuste = () => {
    const num = Number(cantidad);
    if (!usuario.trim() || Number.isNaN(num) || num <= 0) {
      setMensaje('Ingresa un usuario y una cantidad mayor a 0.');
      Alert.alert('Datos incompletos', 'Ingresa un usuario y una cantidad válida.');
      return;
    }

    const nuevoTotal = sumar ? totalCreditos + num : Math.max(0, totalCreditos - num);
    const nuevoMov = {
      id: Date.now().toString(),
      usuario: usuario.trim(),
      concepto: motivo.trim() || 'Ajuste administrativo',
      creditos: `${sumar ? '+' : '−'}${num}`,
      positivo: sumar,
    };

    setTotalCreditos(nuevoTotal);
    setMovimientos([nuevoMov, ...movimientos]);
    setUsuario('');
    setCantidad('');
    setMotivo('');
    setMostrarAjuste(false);
    setMensaje('Ajuste de créditos aplicado correctamente.');
    Alert.alert('Créditos ajustados', 'El movimiento se registró correctamente.');
  };

  const listaVisible = verTodos ? movimientos : movimientos.slice(0, 3);

  return (
    <AdminLayout>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32, gap: espacio.lg }}
      >
        <View style={estilos.header}>
          <Text style={estilos.titulo}>Créditos</Text>
          <Text style={estilos.subtitulo}>Control de horas de la comunidad</Text>
        </View>

        <View style={estilos.banner}>
          <Text style={estilos.bannerEtiqueta}>Créditos en circulación</Text>
          <Text style={estilos.bannerValor}>{totalCreditos.toLocaleString('en-US')}</Text>
          <Text style={estilos.bannerEtiqueta}>1 hora de servicio = 1 crédito</Text>
        </View>

        <View style={estilos.grid}>
          <StatCard etiqueta="Otorgados este mes" valor="+320" detalle="Bienvenida y bonos" />
          <StatCard etiqueta="Intercambiados" valor="1,248" detalle="Entre usuarios" />
        </View>

        <Seccion titulo="Configuración">
          <Tarjeta style={{ paddingVertical: 4 }}>
            <FilaLista
              icono="☺"
              titulo="Créditos de bienvenida"
              subtitulo="Se entregan al registrarse"
              derecha={<Text style={estilos.valor}>5</Text>}
            />
            <FilaLista
              icono="◷"
              titulo="Equivalencia por hora"
              subtitulo="Cálculo automático del servicio"
              derecha={<Text style={estilos.valor}>1</Text>}
              ultima
            />
          </Tarjeta>
        </Seccion>

        <Seccion
          titulo="Movimientos recientes"
          accion={verTodos ? 'Ver menos' : 'Ver todo'}
          onAccion={() => setVerTodos(!verTodos)}
        >
          <Tarjeta style={{ paddingVertical: 4 }}>
            {listaVisible.map((m, i) => (
              <FilaLista
                key={m.id}
                icono={m.positivo ? '↗' : '↙'}
                titulo={m.usuario}
                subtitulo={m.concepto}
                ultima={i === listaVisible.length - 1}
                derecha={
                  <Text style={[estilos.valor, !m.positivo && { color: colores.rojo }]}>
                    {m.creditos}
                  </Text>
                }
              />
            ))}
          </Tarjeta>
        </Seccion>

        {mensaje ? <Text style={estilos.mensaje}>{mensaje}</Text> : null}

        {mostrarAjuste && (
          <Tarjeta style={{ gap: espacio.sm }}>
            <Text style={componentEstilos.seccionTitulo}>Nuevo ajuste</Text>
            <TextInput
              style={estilos.input}
              placeholder="Nombre del usuario"
              value={usuario}
              onChangeText={setUsuario}
            />
            <TextInput
              style={estilos.input}
              placeholder="Cantidad de créditos"
              keyboardType="numeric"
              value={cantidad}
              onChangeText={setCantidad}
            />
            <TextInput
              style={estilos.input}
              placeholder="Motivo (opcional)"
              value={motivo}
              onChangeText={setMotivo}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => setSumar(true)}
                style={[estilos.chip, sumar && estilos.chipActivo]}
              >
                <Text style={sumar ? estilos.chipTextoActivo : estilos.chipTexto}>+ Sumar</Text>
              </Pressable>
              <Pressable
                onPress={() => setSumar(false)}
                style={[estilos.chip, !sumar && estilos.chipActivo]}
              >
                <Text style={!sumar ? estilos.chipTextoActivo : estilos.chipTexto}>− Restar</Text>
              </Pressable>
            </View>
            <Pressable style={estilos.botonPrimario} onPress={aplicarAjuste}>
              <Text style={estilos.botonPrimarioTexto}>Aplicar ajuste</Text>
            </Pressable>
          </Tarjeta>
        )}

        <Pressable
          style={estilos.botonSecundario}
          onPress={() => setMostrarAjuste(!mostrarAjuste)}
        >
          <Text style={estilos.botonSecundarioTexto}>
            {mostrarAjuste ? 'Cerrar ajuste' : 'Ajustar créditos'}
          </Text>
        </Pressable>
      </ScrollView>
    </AdminLayout>
  );
}

const componentEstilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.fondoTarjeta,
    borderRadius: radio.md,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: espacio.md,
  },
  seccionFila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seccionTitulo: { fontSize: 16, fontWeight: '700', color: colores.texto },
  seccionAccion: { fontSize: 13, fontWeight: '600', color: colores.primario },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colores.fondoTarjeta,
    borderRadius: radio.md,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: espacio.md,
    gap: 2,
  },
  statEtiqueta: { fontSize: 12, color: colores.secundario },
  statValor: { fontSize: 26, fontWeight: '800', color: colores.texto },
  statDetalle: { fontSize: 12, fontWeight: '600', color: colores.primario },
  filaLista: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: espacio.md,
    gap: espacio.md,
  },
  filaListaBorde: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  filaIconoContenedor: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filaIcono: { fontSize: 16, color: colores.texto },
  filaInfo: { flex: 1, gap: 2 },
  filaTitulo: { fontSize: 14, fontWeight: '600', color: colores.texto },
  filaSubtitulo: { fontSize: 12, color: colores.secundario },
  filaDerecha: { alignItems: 'flex-end' },
});

const estilos = StyleSheet.create({
  header: { gap: 2 },
  titulo: { fontSize: 24, fontWeight: '800', color: colores.texto },
  subtitulo: { fontSize: 13, color: colores.secundario },
  banner: {
    backgroundColor: colores.primario,
    borderRadius: radio.lg,
    padding: espacio.lg,
    gap: 2,
  },
  bannerEtiqueta: { fontSize: 13, color: '#d1fae5' },
  bannerValor: { fontSize: 36, fontWeight: '800', color: colores.blanco },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.md },
  valor: { fontSize: 16, fontWeight: '800', color: colores.primario },
  mensaje: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: colores.primario,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: colores.texto,
  },
  chip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  chipActivo: { backgroundColor: colores.primario },
  chipTexto: { fontSize: 13, fontWeight: '600', color: colores.secundario },
  chipTextoActivo: { fontSize: 13, fontWeight: '600', color: colores.blanco },
  botonPrimario: {
    backgroundColor: colores.primario,
    borderRadius: radio.md,
    alignItems: 'center',
    paddingVertical: 12,
  },
  botonPrimarioTexto: { fontSize: 14, fontWeight: '700', color: colores.blanco },
  botonSecundario: {
    backgroundColor: colores.fondoTarjeta,
    borderRadius: radio.md,
    borderWidth: 1,
    borderColor: colores.borde,
    alignItems: 'center',
    paddingVertical: 12,
  },
  botonSecundarioTexto: { fontSize: 14, fontWeight: '700', color: colores.primario },
});
