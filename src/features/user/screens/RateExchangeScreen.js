import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { icons, photos } from '../images';
import { excel } from '../services';
import { colors, styles } from '../styles';
import TakenServicesScreen from './TakenServicesScreen';
import { guardarCalificacion } from '../../../repositories/calificacionesRepository';

export default function RateExchangeScreen({ onBack, onOpen, from = 'takenServices' }) {
    const [puntuacion, setPuntuacion] = useState(0);
    const [comentario, setComentario] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    const enviarValoracion = async () => {
        if (puntuacion === 0) {
            setError('Selecciona una puntuación de 1 a 5 estrellas.');
            Alert.alert('Puntuación requerida', 'Selecciona de 1 a 5 estrellas.');
            return;
        }

        setGuardando(true);
        setError('');
        try {
            await guardarCalificacion({
                puntuacion,
                comentario,
            });
            Alert.alert('¡Gracias por calificar!', 'Tu valoración se guardó en SQLite.');
            onOpen('reviews');
        } catch {
            setError('No se pudo guardar la valoración.');
            Alert.alert('Error', 'No se pudo guardar la valoración.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <View style={styles.grow}>
            <View style={styles.grow} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <TakenServicesScreen onOpen={onOpen} />
            </View>
            <View style={local.overlay}>
                <View style={local.sheet}>
                    <ScrollView contentContainerStyle={local.content}>
                        <View style={local.handle} />
                        <Text accessibilityRole="header" style={styles.title}>Ya puedes calificar este servicio</Text>
                        <View style={styles.row}>
                            <Image source={photos.lucia} accessible={false} style={local.avatar} />
                            <View style={styles.grow}>
                                <Text style={styles.label}>{excel.name}</Text>
                                <Text style={styles.small}>{excel.person}</Text>
                            </View>
                        </View>
                        <Text style={styles.label}>
                            ¿Cómo fue tu experiencia? {puntuacion > 0 ? `(${puntuacion}/5)` : ''}
                        </Text>
                        <View style={local.stars}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Pressable
                                    key={star}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${star} estrellas`}
                                    onPress={() => setPuntuacion(star)}
                                    style={local.starButton}
                                >
                                    <Image
                                        source={star <= puntuacion ? icons.rating : icons.star}
                                        accessible={false}
                                        style={local.starIcon}
                                    />
                                </Pressable>
                            ))}
                        </View>
                        <View style={styles.stack}>
                            <Text style={styles.label}>Comentario · opcional</Text>
                            <TextInput
                                style={[styles.field, styles.multiline, local.input]}
                                placeholder="Cuéntanos un poco más…"
                                placeholderTextColor={colors.muted}
                                value={comentario}
                                onChangeText={setComentario}
                                multiline
                            />
                        </View>
                        {error ? <Text style={styles.error}>{error}</Text> : null}
                        <Pressable
                            accessibilityRole="button"
                            onPress={enviarValoracion}
                            disabled={guardando}
                            style={styles.action}
                        >
                            <Image source={icons.arrow} accessible={false} />
                            <Text style={styles.actionText}>
                                {guardando ? 'Enviando...' : 'Enviar valoración'}
                            </Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" onPress={() => onBack(from)} style={styles.link}>
                            <Text style={[styles.accent, local.cancel]}>Ahora no</Text>
                        </Pressable>
                    </ScrollView>
                </View>
            </View>
        </View>
    );
}

const local = StyleSheet.create({
    overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(32,59,48,0.4)', justifyContent: 'flex-end' },
    sheet: { width: '100%', maxWidth: 600, maxHeight: '95%', alignSelf: 'center', borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.white, overflow: 'hidden' },
    content: { gap: 14, padding: 24 },
    handle: { width: 40, height: 4, alignSelf: 'center', backgroundColor: colors.border, borderRadius: 2 },
    avatar: { width: 40, height: 40, borderRadius: 20 },
    stars: { flexDirection: 'row', justifyContent: 'space-evenly' },
    starButton: { padding: 6 },
    starIcon: { width: 28, height: 28, resizeMode: 'contain' },
    input: { color: colors.text },
    cancel: { textAlign: 'center', paddingVertical: 8 },
});
