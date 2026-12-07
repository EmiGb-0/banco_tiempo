import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import AdminLayout from '../layouts/AdminLayout';
import {
  eliminarReporte,
  obtenerReportes,
  obtenerResumenPlataforma,
} from '../../../repositories/reportesRepository';

export default function ReportsScreen({ navigate, onOpen }) {
  const [filtro, setFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [reportes, setReportes] = useState([]);
  const [resumen, setResumen] = useState({ usuarios: 0, servicios: 0, creditos: 0 });
  const [expandidoId, setExpandidoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const chips = ['Todos', 'Usuarios', 'Servicios', 'Créditos', 'Actividad'];

  const cargarDatos = async (tipo = filtro, texto = busqueda) => {
    try {
      const [lista, stats] = await Promise.all([
        obtenerReportes(tipo, texto),
        obtenerResumenPlataforma(),
      ]);
      setReportes(lista);
      setResumen(stats);
    } catch (error) {
      console.error('Error al cargar reportes:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos(filtro, busqueda);
  }, [filtro, busqueda]);

  const descargarReporte = (r) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const contenido = `Titulo,Tipo,Formato,Fecha,Resumen,Nota\n"${r.titulo}","${r.tipo}","${r.formato}","${r.fecha_creacion}","${r.resumen_datos || ''}","${r.nota || ''}"`;
      const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `${r.titulo.toLowerCase().replace(/\s+/g, '_')}.csv`;
      enlace.click();
      URL.revokeObjectURL(url);
    }
    const msg = `Reporte "${r.titulo}" (${r.formato}) exportado correctamente.`;
    setMensaje(msg);
    Alert.alert('Descarga lista', msg);
  };

  const ejecutarEliminar = async (r) => {
    await eliminarReporte(r.id_reporte);
    setMensaje(`Reporte "${r.titulo}" eliminado.`);
    await cargarDatos(filtro, busqueda);
  };

  const confirmarEliminar = (r) => {
    const texto = `¿Eliminar el reporte "${r.titulo}"?`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(texto)) {
        ejecutarEliminar(r);
      }
      return;
    }
    Alert.alert('Eliminar reporte', texto, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => ejecutarEliminar(r) },
    ]);
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Reportes</Text>
        <Text style={styles.subtitulo}>Historial, resumen en vivo y exportación</Text>

        {/* Mini KPIs desde SQLite */}
        <View style={styles.filaKpi}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValor}>{reportes.length}</Text>
            <Text style={styles.kpiLabel}>Reportes</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValor}>{resumen.usuarios}</Text>
            <Text style={styles.kpiLabel}>Usuarios</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValor}>{resumen.servicios}</Text>
            <Text style={styles.kpiLabel}>Servicios</Text>
          </View>
        </View>

        {/* Buscador */}
        <View style={styles.cajaBusqueda}>
          <Text style={styles.iconoLupa}>🔍</Text>
          <TextInput
            style={styles.inputBusqueda}
            placeholder="Buscar reporte o formato..."
            placeholderTextColor="#94a3b8"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <Pressable
          style={styles.boton}
          onPress={() => (navigate ? navigate('generateReport') : onOpen && onOpen('generateReport'))}
        >
          <Text style={styles.textoBoton}>Generar nuevo reporte →</Text>
        </Pressable>

        {/* Filtros por tipo */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={styles.filaChips}>
            {chips.map((c) => (
              <Pressable
                key={c}
                onPress={() => setFiltro(c)}
                style={[styles.chip, filtro === c && styles.chipActivo]}
              >
                <Text style={[styles.textoChip, filtro === c && styles.textoChipActivo]}>
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        {cargando ? (
          <ActivityIndicator size="large" color="#16805f" style={{ marginTop: 20 }} />
        ) : reportes.length > 0 ? (
          reportes.map((r) => {
            const abierto = expandidoId === r.id_reporte;
            return (
              <View key={r.id_reporte} style={styles.tarjeta}>
                <View style={styles.filaEncabezado}>
                  <Text style={styles.reporteTitulo}>{r.titulo}</Text>
                  <View style={styles.badgeVerde}>
                    <Text style={styles.textoVerde}>{r.estado}</Text>
                  </View>
                </View>

                <Text style={styles.detalle}>
                  {r.tipo} · {String(r.fecha_creacion).slice(0, 10)} · {r.formato} · {r.peso}
                </Text>

                {abierto && (
                  <View style={styles.cajaDetalle}>
                    <Text style={styles.detalleLabel}>Resumen de datos:</Text>
                    <Text style={styles.detalleTexto}>{r.resumen_datos || 'Sin datos adicionales'}</Text>
                    {r.nota ? (
                      <>
                        <Text style={[styles.detalleLabel, { marginTop: 6 }]}>Nota:</Text>
                        <Text style={styles.detalleTexto}>{r.nota}</Text>
                      </>
                    ) : null}
                  </View>
                )}

                <View style={styles.filaAcciones}>
                  <Pressable onPress={() => descargarReporte(r)}>
                    <Text style={styles.accionPrincipal}>Descargar</Text>
                  </Pressable>
                  <Pressable onPress={() => setExpandidoId(abierto ? null : r.id_reporte)}>
                    <Text style={styles.accionSecundaria}>
                      {abierto ? 'Ocultar detalle' : 'Ver detalle'}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => confirmarEliminar(r)}>
                    <Text style={styles.accionEliminar}>Eliminar</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.vacioTexto}>No hay reportes con ese filtro</Text>
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  subtitulo: { fontSize: 13, color: '#64748b', marginBottom: 14 },
  filaKpi: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  kpiValor: { fontSize: 20, fontWeight: 'bold', color: '#16805f' },
  kpiLabel: { fontSize: 11, color: '#64748b', marginTop: 2 },
  cajaBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  iconoLupa: { fontSize: 14, marginRight: 8 },
  inputBusqueda: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1f2937' },
  boton: {
    backgroundColor: '#16805f',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 14,
  },
  textoBoton: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  filaChips: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipActivo: { backgroundColor: '#16805f', borderColor: '#16805f' },
  textoChip: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  textoChipActivo: { color: '#ffffff' },
  mensaje: {
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '600',
    color: '#16805f',
    textAlign: 'center',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  filaEncabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reporteTitulo: { fontSize: 15, fontWeight: 'bold', color: '#1f2937', flex: 1, marginRight: 8 },
  badgeVerde: { backgroundColor: '#d1fae5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  textoVerde: { fontSize: 11, fontWeight: 'bold', color: '#065f46' },
  detalle: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  cajaDetalle: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  detalleLabel: { fontSize: 11, fontWeight: 'bold', color: '#1f2937' },
  detalleTexto: { fontSize: 12, color: '#475569', marginTop: 2 },
  filaAcciones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
  },
  accionPrincipal: { fontSize: 13, fontWeight: 'bold', color: '#16805f' },
  accionSecundaria: { fontSize: 13, fontWeight: '600', color: '#475569' },
  accionEliminar: { fontSize: 13, fontWeight: '600', color: '#dc2626' },
  vacio: { padding: 24, alignItems: 'center', backgroundColor: '#fff', borderRadius: 10 },
  vacioTexto: { fontSize: 14, color: '#64748b' },
});
