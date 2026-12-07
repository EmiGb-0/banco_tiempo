import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons, photos } from '../images';
import { credits, time } from '../services';
import { styles, colors } from '../styles';
import { obtenerCategoriasActivas } from '../../../repositories/categoriasRepository';
import { obtenerServiciosPublicados } from '../../../repositories/serviciosRepository';

const fotos = [photos.excel, photos.english, photos.garden, photos.camera];

export default function CategoriesScreen({ category = null, onOpen }) {
  const [categorias, setCategorias] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let activo = true;
    async function cargar() {
      setCargando(true);
      try {
        if (category) {
          const lista = await obtenerServiciosPublicados(category.nombre || category.name, '');
          if (activo) setServicios(lista);
        } else {
          const lista = await obtenerCategoriasActivas('');
          if (activo) setCategorias(lista);
        }
      } catch (error) { console.error('Error al cargar categorías:', error); }
      finally { if (activo) setCargando(false); }
    }
    cargar();
    return () => { activo = false; };
  }, [category?.id_categoria, category?.nombre, category?.name]);

  return (
    <UserLayout>
      <Text style={styles.muted}>{category ? category.descripcion : 'Explora los talentos de la comunidad.'}</Text>
      {category ? <Text style={styles.section}>Servicios disponibles</Text> : null}
      {cargando ? <ActivityIndicator size="large" color={colors.accent} /> : category ? (
        servicios.length ? servicios.map((service, index) => (
          <Pressable key={service.id_servicio} onPress={() => onOpen('viewService', { service: { ...service, name: service.titulo, category: service.categoria_nombre, person: service.proveedor, hours: service.duracion_estimada, mode: service.modalidad, description: service.descripcion, photo: fotos[index % fotos.length] }, from: 'categoryDetail', category })} style={[styles.card, styles.photoCard]}>
            <Image source={fotos[index % fotos.length]} style={styles.cardPhoto} accessible={false} />
            <View style={styles.cardContent}>
              <Text style={styles.caption}>{service.categoria_nombre}</Text>
              <Text style={styles.body}>{service.titulo}</Text>
              <Text style={styles.small}>{service.proveedor}</Text>
              <Text style={styles.credit}>{time(service.duracion_estimada)} · {credits(service.duracion_estimada)}</Text>
            </View>
          </Pressable>
        )) : <Text style={styles.muted}>Todavía no hay servicios publicados en esta categoría.</Text>
      ) : categorias.map((item) => (
        <Pressable key={item.id_categoria} onPress={() => onOpen('categoryDetail', { category: item })} style={[styles.card, styles.padded, styles.row]}>
          <View style={[styles.badge, { backgroundColor: item.color || colors.mint }]}><Text>{item.icono || '✦'}</Text></View>
          <View style={[styles.grow, styles.stack]}>
            <Text style={styles.label}>{item.nombre}</Text>
            <Text style={styles.small}>{item.descripcion}</Text>
            <Text style={styles.caption}>{item.servicios} servicios disponibles</Text>
          </View>
          <Image source={icons.right} accessible={false} />
        </Pressable>
      ))}
    </UserLayout>
  );
}
