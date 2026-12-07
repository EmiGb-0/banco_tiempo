
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import AdminLayout from '../layouts/AdminLayout';
import { obtenerDatosDashboard } from '../../../repositories/reportesRepository';
import { obtenerResumenCreditos } from '../../../repositories/creditosRepository';
 
// Constantes de diseño y tema
const colores = {
  primario: '#16805f',
  blanco: '#ffffff',
  texto: '#1f2937',
  secundario: '#64748b',
  borde: '#e2e8f0',
  fondoTarjeta: '#ffffff',
  verdeFondo: '#d1fae5',
};
 
const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
const radio = { sm: 6, md: 10, lg: 14 };
 
// Componentes auxiliares
function Tarjeta({ children, style }) {
  return <View style={[componentEstilos.tarjeta, style]}>{children}</View>;
}
 
function Seccion({ titulo, children }) {
  return (
    <View style={{ gap: espacio.sm }}>
      <Text style={componentEstilos.seccionTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}
 
function StatCard({ etiqueta, valor, detalle, destacada }) {
  return (
    <View style={[componentEstilos.stat, destacada && componentEstilos.statDestacada]}>
      <Text style={[componentEstilos.statEtiqueta, destacada && { color: '#d1fae5' }]}>{etiqueta}</Text>
      <Text style={[componentEstilos.statValor, destacada && { color: colores.blanco }]}>{valor}</Text>
      {detalle ? (
        <Text style={[componentEstilos.statDetalle, destacada && { color: '#d1fae5' }]}>{detalle}</Text>
      ) : null}
    </View>
  );
}
 
function Chip({ texto, activo, onPress }) {
  return (
    <Pressable onPress={onPress} style={[componentEstilos.chip, activo && componentEstilos.chipActivo]}>
      <Text style={[componentEstilos.chipTexto, activo && { color: colores.blanco }]}>{texto}</Text>
    </Pressable>
  );
}
 
export default function DashboardScreen() {
  const [periodo, setPeriodo] = useState('Total');
  const [datos, setDatos] = useState({ usuarios: 0, servicios: 0, solicitudes: 0, intercambios: 0, horas: 0, categorias: [] });
  const [creditos, setCreditos] = useState(0);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    Promise.all([obtenerDatosDashboard(), obtenerResumenCreditos()])
      .then(([resumen, mov]) => { setDatos(resumen); setCreditos(mov.otorgados - mov.utilizados); })
      .catch(error => console.error('Error al cargar dashboard:', error))
      .finally(() => setCargando(false));
  }, []);
  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32, gap: espacio.lg }}>
        <View style={estilos.header}><Text style={estilos.titulo}>Dashboard</Text><Text style={estilos.subtitulo}>Resumen general de la base de datos local</Text></View>
        <View style={estilos.fila}><Chip texto="Total" activo={periodo === 'Total'} onPress={() => setPeriodo('Total')} /></View>
        <View style={estilos.grid}>
          <StatCard etiqueta="Usuarios activos" valor={String(datos.usuarios)} destacada />
          <StatCard etiqueta="Servicios publicados" valor={String(datos.servicios)} />
          <StatCard etiqueta="Intercambios completados" valor={String(datos.intercambios)} />
          <StatCard etiqueta="Créditos netos" valor={Math.round(creditos)} />
        </View>
        <Seccion titulo="Horas intercambiadas">
          <Tarjeta><Text style={componentEstilos.statValor}>{cargando ? '...' : `${Math.round(datos.horas)} h`}</Text><Text style={componentEstilos.statDetalle}>Total de horas de intercambios completados</Text></Tarjeta>
        </Seccion>
        <Seccion titulo="Categorías con más servicios publicados">
          <Tarjeta style={{ gap: espacio.md }}>
            {datos.categorias.length ? datos.categorias.map(c => <View key={c.nombre} style={{ gap: 6 }}><View style={estilos.filaEntre}><Text style={estilos.categoriaNombre}>{c.nombre}</Text><Text style={estilos.barraEtiqueta}>{c.total} servicios</Text></View><View style={estilos.progresoFondo}><View style={[estilos.progreso, { width: `${c.porcentaje}%` }]} /></View></View>) : <Text style={componentEstilos.statDetalle}>No hay servicios publicados.</Text>}
          </Tarjeta>
        </Seccion>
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
  seccionTitulo: { fontSize: 16, fontWeight: '700', color: colores.texto },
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
  statDestacada: { backgroundColor: colores.primario, borderColor: colores.primario },
  statEtiqueta: { fontSize: 12, color: colores.secundario },
  statValor: { fontSize: 26, fontWeight: '800', color: colores.texto },
  statDetalle: { fontSize: 12, fontWeight: '600', color: colores.primario },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colores.fondoTarjeta,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  chipActivo: { backgroundColor: colores.primario, borderColor: colores.primario },
  chipTexto: { fontSize: 13, fontWeight: '600', color: colores.secundario },
});
 
const estilos = StyleSheet.create({
  header: { gap: 2 },
  titulo: { fontSize: 24, fontWeight: '800', color: colores.texto },
  subtitulo: { fontSize: 13, color: colores.secundario },
  fila: { flexDirection: 'row', gap: espacio.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.md },
  grafica: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 170 },
  barraContenedor: { alignItems: 'center', gap: 4 },
  barra: { width: 28, backgroundColor: colores.primario, borderRadius: radio.sm },
  barraValor: { fontSize: 12, fontWeight: '700', color: colores.texto },
  barraEtiqueta: { fontSize: 12, color: colores.secundario },
  filaEntre: { flexDirection: 'row', justifyContent: 'space-between' },
  categoriaNombre: { fontSize: 14, color: colores.texto },
  progresoFondo: { height: 8, borderRadius: 999, backgroundColor: colores.verdeFondo },
  progreso: { height: 8, borderRadius: 999, backgroundColor: colores.primario },
});