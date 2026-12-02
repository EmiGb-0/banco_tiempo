import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AdminLayout from '../layouts/AdminLayout';
import { cambiarEstadoCategoria, obtenerCategorias } from '../../../repositories/categoriasRepository';

export default function CategoriesScreen({ navigate, onOpen }) {
  const [busqueda, setBusqueda] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarCategorias = async (texto = busqueda) => {
    try {
      const datos = await obtenerCategorias(texto);
      setCategorias(datos);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCategorias(busqueda);
  }, [busqueda]);

  const toggleEstado = async (categoria) => {
    const nuevoEstado = categoria.estado === 'Activa' ? 'Inactiva' : 'Activa';
    await cambiarEstadoCategoria(categoria.id_categoria, nuevoEstado);
    await cargarCategorias(busqueda);
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Categorías</Text>
        <Text style={styles.subtitulo}>{categorias.length} categorías registradas</Text>

        <View style={styles.cajaBusqueda}>
          <Text style={styles.iconoLupa}>🔍</Text>
          <TextInput
            style={styles.inputBusqueda}
            placeholder="Buscar categoría..."
            placeholderTextColor="#94a3b8"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <Pressable
          style={styles.boton}
          onPress={() => (navigate ? navigate('createCategory') : onOpen && onOpen('createCategory'))}
        >
          <Text style={styles.textoBoton}>Nueva categoría →</Text>
        </Pressable>

        {cargando ? (
          <ActivityIndicator size="large" color="#16805f" style={{ marginTop: 24 }} />
        ) : (
          <View style={styles.tarjeta}>
            {categorias.length > 0 ? (
              categorias.map((c, i) => {
                const activa = c.estado === 'Activa';
                return (
                  <View
                    key={c.id_categoria}
                    style={[styles.fila, i < categorias.length - 1 && styles.bordeFila]}
                  >
                    <View style={styles.cajaIcono}>
                      <Text style={[styles.textoIcono, { color: c.color || '#16805f' }]}>
                        {c.icono || '✎'}
                      </Text>
                    </View>

                    <View style={styles.info}>
                      <Text style={styles.nombreCategoria}>{c.nombre}</Text>
                      <Text style={styles.serviciosCategoria}>{c.servicios} servicios</Text>
                    </View>

                    <View style={styles.derecha}>
                      <View style={[styles.badge, activa ? styles.badgeVerde : styles.badgeGris]}>
                        <Text style={[styles.textoBadge, activa ? styles.textoVerde : styles.textoGris]}>
                          {c.estado}
                        </Text>
                      </View>
                      <Pressable onPress={() => toggleEstado(c)}>
                        <Text style={styles.textoEditar}>
                          {activa ? 'Desactivar' : 'Activar'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.vacio}>
                <Text style={styles.vacioTexto}>No se encontraron categorías</Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitulo: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 14,
  },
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
  iconoLupa: {
    fontSize: 14,
    marginRight: 8,
  },
  inputBusqueda: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  boton: {
    backgroundColor: '#16805f',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 14,
  },
  textoBoton: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  bordeFila: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  cajaIcono: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoIcono: {
    fontSize: 18,
    color: '#16805f',
  },
  info: {
    flex: 1,
  },
  nombreCategoria: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 2,
  },
  serviciosCategoria: {
    fontSize: 12,
    color: '#64748b',
  },
  derecha: {
    alignItems: 'flex-end',
    gap: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeVerde: {
    backgroundColor: '#d1fae5',
  },
  badgeGris: {
    backgroundColor: '#f1f5f9',
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoVerde: {
    color: '#065f46',
  },
  textoGris: {
    color: '#64748b',
  },
  textoEditar: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16805f',
  },
  vacio: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  vacioTexto: {
    fontSize: 14,
    color: '#64748b',
  },
});
