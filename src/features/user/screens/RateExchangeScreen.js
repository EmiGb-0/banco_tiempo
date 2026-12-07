import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { colors, styles } from '../styles';
import { guardarCalificacion } from '../../../repositories/calificacionesRepository';

export default function RateExchangeScreen({ idIntercambio, currentUser, onBack, onOpen, from = 'takenServices' }) {
  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const enviar = async () => {
    if (!idIntercambio || !currentUser?.id_usuario) { setError('No se identificó el intercambio o el usuario.'); return; }
    if (!puntuacion) { setError('Selecciona una puntuación de 1 a 5 estrellas.'); return; }
    setGuardando(true); setError('');
    try {
      await guardarCalificacion({ id_intercambio: idIntercambio, id_evaluador: currentUser.id_usuario, puntuacion, comentario });
      Alert.alert('Valoración guardada', 'Tu evaluación se registró correctamente.');
      onOpen('reviews');
    } catch (e) { setError(e?.message || 'No se pudo guardar la valoración.'); }
    finally { setGuardando(false); }
  };
  return <UserLayout>
    <ScrollView contentContainerStyle={local.content}>
      <Text style={styles.title}>Calificar intercambio</Text>
      <Text style={styles.muted}>Comparte cómo fue tu experiencia. Solo puedes calificar intercambios completados en los que participaste.</Text>
      <Text style={styles.label}>¿Cómo fue tu experiencia? {puntuacion ? `(${puntuacion}/5)` : ''}</Text>
      <View style={local.stars}>{[1,2,3,4,5].map(star => <Pressable key={star} onPress={() => setPuntuacion(star)}><Image source={star <= puntuacion ? icons.rating : icons.star} style={local.star} /></Pressable>)}</View>
      <Text style={styles.label}>Comentario · opcional</Text>
      <TextInput value={comentario} onChangeText={setComentario} multiline placeholder="Escribe tu comentario..." style={[styles.field, styles.multiline]} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable disabled={guardando} onPress={enviar} style={styles.action}><Text style={styles.actionText}>{guardando ? 'Guardando...' : 'Enviar valoración'}</Text></Pressable>
      <Pressable onPress={() => onBack(from)} style={styles.link}><Text style={styles.accent}>Ahora no</Text></Pressable>
    </ScrollView>
  </UserLayout>;
}
const local = StyleSheet.create({ content: { gap: 16, paddingBottom: 24 }, stars: { flexDirection: 'row', justifyContent: 'space-evenly' }, star: { width: 32, height: 32, resizeMode: 'contain' } });
