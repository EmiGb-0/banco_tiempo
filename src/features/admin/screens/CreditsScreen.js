import React, { useEffect, useState } from 'react';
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
import { obtenerResumenCreditos, obtenerMovimientosAdministrativos, registrarAjusteCredito } from '../../../repositories/creditosRepository';
import { buscarUsuarioParaAjuste } from '../../../repositories/usuariosRepository';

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

export default function CreditsScreen() {
  const [totalCreditos, setTotalCreditos] = useState(0);
  const [resumen, setResumen] = useState({ otorgados: 0, utilizados: 0 });
  const [movimientos, setMovimientos] = useState([]);
  const [verTodos, setVerTodos] = useState(false);
  const [mostrarAjuste, setMostrarAjuste] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState('');
  const [sumar, setSumar] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const [datos, lista] = await Promise.all([obtenerResumenCreditos(), obtenerMovimientosAdministrativos()]);
      setResumen(datos);
      setTotalCreditos(datos.otorgados - datos.utilizados);
      setMovimientos(lista);
    } catch (error) { console.error('Error al cargar créditos administrativos:', error); }
    finally { setCargando(false); }
  };
  useEffect(() => { cargar(); }, []);

  const aplicarAjuste = async () => {
    const num = Number(cantidad);
    if (!usuario.trim() || !Number.isInteger(num) || num <= 0) {
      setMensaje('Ingresa un usuario y una cantidad entera de créditos mayor a cero.');
      Alert.alert('Datos incompletos', 'Ingresa un usuario y una cantidad válida.');
      return;
    }
    try {
      const encontrado = await buscarUsuarioParaAjuste(usuario);
      if (!encontrado) { setMensaje('No se encontró el usuario indicado.'); return; }
      await registrarAjusteCredito({
        id_usuario: encontrado.id_usuario,
        tipo_movimiento: sumar ? 'Credito' : 'Debito',
        cantidad: num,
        descripcion: motivo.trim() || 'Ajuste administrativo',
      });
      setUsuario(''); setCantidad(''); setMotivo(''); setMostrarAjuste(false);
      setMensaje(`Ajuste aplicado a ${encontrado.nombre} ${encontrado.apellido_paterno}.`);
      Alert.alert('Créditos ajustados', 'El movimiento se guardó en SQLite.');
      await cargar();
    } catch (error) {
      setMensaje(error?.message || 'No se pudo aplicar el ajuste.');
      Alert.alert('No se pudo aplicar', error?.message || 'Ocurrió un error.');
    }
  };
  const listaVisible = verTodos ? movimientos : movimientos.slice(0, 5);

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32, gap: espacio.lg }}>
        <View style={estilos.header}><Text style={estilos.titulo}>Créditos</Text><Text style={estilos.subtitulo}>Control de horas de la comunidad</Text></View>
        <View style={estilos.banner}><Text style={estilos.bannerEtiqueta}>Saldo neto de créditos</Text><Text style={estilos.bannerValor}>{Math.round(totalCreditos).toLocaleString('es-MX')}</Text><Text style={estilos.bannerEtiqueta}>1 hora de servicio = 1 crédito</Text></View>
        <View style={estilos.grid}><StatCard etiqueta="Créditos otorgados" valor={Math.round(resumen.otorgados)} detalle="Intercambios y ajustes" /><StatCard etiqueta="Créditos utilizados" valor={Math.round(resumen.utilizados)} detalle="Servicios recibidos" /></View>
        {mensaje ? <Text style={estilos.mensaje}>{mensaje}</Text> : null}
        <Seccion titulo="Movimientos registrados" accion={verTodos ? 'Ver menos' : 'Ver todo'} onAccion={() => setVerTodos(!verTodos)}>
          <Tarjeta style={{ paddingVertical: 4 }}>
            {cargando ? <Text style={estilos.filaSubtitulo}>Cargando movimientos...</Text> : listaVisible.length ? listaVisible.map((m, i) => {
              const positivo = m.tipo_movimiento === 'Credito';
              return <FilaLista key={`${m.id_usuario}-${m.id}-${i}`} icono={positivo ? '↗' : '↙'} titulo={m.usuario} subtitulo={`${m.servicio || m.descripcion} · ${String(m.fecha).slice(0, 10)}`} ultima={i === listaVisible.length - 1} derecha={<Text style={[estilos.valor, !positivo && { color: colores.rojo }]}>{positivo ? '+' : '−'}{Math.round(Number(m.cantidad))}</Text>} />;
            }) : <Text style={estilos.filaSubtitulo}>No hay movimientos registrados.</Text>}
          </Tarjeta>
        </Seccion>
        {mostrarAjuste && <Tarjeta style={{ gap: espacio.sm }}>
          <Text style={componentEstilos.seccionTitulo}>Nuevo ajuste</Text>
          <TextInput style={estilos.input} placeholder="Correo o nombre completo del usuario" value={usuario} onChangeText={setUsuario} />
          <TextInput style={estilos.input} placeholder="Cantidad entera de créditos" keyboardType="number-pad" value={cantidad} onChangeText={setCantidad} />
          <TextInput style={estilos.input} placeholder="Motivo (opcional)" value={motivo} onChangeText={setMotivo} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={() => setSumar(true)} style={[estilos.chip, sumar && estilos.chipActivo]}><Text style={sumar ? estilos.chipTextoActivo : estilos.chipTexto}>+ Sumar</Text></Pressable>
            <Pressable onPress={() => setSumar(false)} style={[estilos.chip, !sumar && estilos.chipActivo]}><Text style={!sumar ? estilos.chipTextoActivo : estilos.chipTexto}>− Restar</Text></Pressable>
          </View>
          <Pressable style={estilos.botonPrimario} onPress={aplicarAjuste}><Text style={estilos.botonPrimarioTexto}>Aplicar ajuste</Text></Pressable>
        </Tarjeta>}
        <Pressable style={estilos.botonSecundario} onPress={() => setMostrarAjuste(!mostrarAjuste)}><Text style={estilos.botonSecundarioTexto}>{mostrarAjuste ? 'Cerrar ajuste' : 'Ajustar créditos'}</Text></Pressable>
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
