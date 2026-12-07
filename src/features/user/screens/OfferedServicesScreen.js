
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { styles, colors } from '../styles';
import { obtenerIntercambiosUsuario } from '../../../repositories/intercambiosRepository';

export default function OfferedServicesScreen({ onOpen, currentUser }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const intercambios = await obtenerIntercambiosUsuario(
          currentUser?.id_usuario
        );

        // Mostrar solamente los intercambios donde
        // el usuario actual es quien proporciona el servicio.
        const ofrecidos = intercambios.filter(
          item =>
            Number(item.id_proveedor) === Number(currentUser?.id_usuario)
        );

        if (activo) setLista(ofrecidos);
      } catch (error) {
        console.error('Error al cargar intercambios ofrecidos:', error);
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargar();

    return () => {
      activo = false;
    };
  }, [currentUser?.id_usuario]);

  return (
    <UserLayout>
      <View style={styles.wrap}>
        {['Tomados', 'Ofrecidos'].map(label => (
          <Pressable
            key={label}
            onPress={() =>
              onOpen(
                label === 'Ofrecidos'
                  ? 'offeredServices'
                  : 'takenServices'
              )
            }
            style={[
              styles.chip,
              label === 'Ofrecidos' && styles.selected
            ]}
          >
            <Text
              style={[
                styles.small,
                label === 'Ofrecidos' && styles.white
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color={colors.accent} />
      ) : lista.length ? (
        lista.map(item => (
          <View key={item.id_intercambio} style={styles.list}>
            <Pressable
              onPress={() =>
                onOpen('exchangeDetail', {
                  idIntercambio: item.id_intercambio
                })
              }
              style={[styles.card, styles.padded]}
            >
              <Text style={styles.caption}>
                Intercambio #{item.id_intercambio}
              </Text>

              <Text style={styles.body}>
                {item.servicio_titulo}
              </Text>

              <Text style={styles.small}>
                Solicitante: {item.solicitante}
              </Text>

              <Text style={styles.credit}>
                {item.horas_acordadas} horas · {item.modalidad}
              </Text>

              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      item.estado === 'Completado'
                        ? colors.mint
                        : colors.sand
                  }
                ]}
              >
                <Text style={styles.badgeText}>
                  {item.estado}
                </Text>
              </View>

              <View style={{ marginTop: 8 }}>
                <Text style={styles.small}>
                  Confirmación del solicitante:{' '}
                  {item.confirmado_solicitante
                    ? 'Confirmado'
                    : 'Pendiente'}
                </Text>

                <Text style={styles.small}>
                  Tu confirmación:{' '}
                  {item.confirmado_proveedor
                    ? 'Confirmado'
                    : 'Pendiente'}
                </Text>
              </View>

              <Text style={[styles.accent, { marginTop: 10 }]}>
                Ver intercambio
              </Text>
            </Pressable>
          </View>
        ))
      ) : (
        <Text style={styles.muted}>
          Todavía no tienes intercambios ofrecidos.
        </Text>
      )}
    </UserLayout>
  );
}
