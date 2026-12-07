import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { credits } from '../services';
import { colors, styles } from '../styles';
import { obtenerCategorias } from '../../../repositories/categoriasRepository';
import { crearServicio } from '../../../repositories/serviciosRepository';

export default function CreateServiceScreen({ onOpen, currentUser }) {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [idCategoria, setIdCategoria] = useState(1);
    const [modalidad, setModalidad] = useState('Virtual');
    const [duracion, setDuracion] = useState('2');
    const [categorias, setCategorias] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        obtenerCategorias('')
            .then((lista) => {
                const activas = lista.filter((c) => c.estado === 'Activa');
                setCategorias(activas);
                if (activas.length > 0) setIdCategoria(activas[0].id_categoria);
            })
            .catch(() => {});
    }, []);

    const publicar = async () => {
        if (!titulo.trim() || !descripcion.trim() || !duracion.trim()) {
            setError('Título, descripción y duración son obligatorios.');
            return;
        }
        const horasNum = Number(duracion);
        if (Number.isNaN(horasNum) || horasNum <= 0) {
            setError('La duración debe ser mayor a 0.');
            return;
        }

        setGuardando(true);
        setError('');
        try {
            await crearServicio({
                id_usuario: currentUser?.id_usuario || 2,
                id_categoria: idCategoria,
                titulo,
                descripcion,
                duracion_estimada: horasNum,
                modalidad,
            });
            setTitulo('');
            setDescripcion('');
            Alert.alert('Servicio publicado', 'Tu servicio se publicó correctamente.');
            onOpen('servicePublished');
        } catch (e) {
            setError('No se pudo publicar el servicio.');
            onOpen('publishError');
        } finally {
            setGuardando(false);
        }
    };

    const horasPreview = Number(duracion) > 0 ? Number(duracion) : 0;

    return (
        <UserLayout contentStyle={{ gap: 12 }}>
            <Text accessibilityRole="header" style={styles.title}>Crear servicio</Text>

            <View style={styles.stack}>
                <Text style={styles.label}>Título del servicio</Text>
                <TextInput
                    style={[styles.field, local.input]}
                    placeholder="Ej. Asesoría de React Native"
                    placeholderTextColor={colors.muted}
                    value={titulo}
                    onChangeText={setTitulo}
                />
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Descripción</Text>
                <TextInput
                    style={[styles.field, styles.multiline, local.input]}
                    placeholder="Describe el servicio que vas a ofrecer"
                    placeholderTextColor={colors.muted}
                    value={descripcion}
                    onChangeText={setDescripcion}
                    multiline
                />
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Categoría</Text>
                <View style={styles.wrap}>
                    {categorias.map((c) => {
                        const sel = c.id_categoria === idCategoria;
                        return (
                            <Pressable
                                key={c.id_categoria}
                                onPress={() => setIdCategoria(c.id_categoria)}
                                style={[styles.chip, sel && styles.selected]}
                            >
                                <Text style={[styles.small, sel && styles.white]}>{c.nombre}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Modalidad</Text>
                <View style={styles.wrap}>
                    {['Virtual', 'Presencial'].map((m) => {
                        const sel = m === modalidad;
                        return (
                            <Pressable
                                key={m}
                                onPress={() => setModalidad(m)}
                                style={[styles.chip, sel && styles.selected]}
                            >
                                <Text style={[styles.small, sel && styles.white]}>{m}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={local.columns}>
                <View style={[styles.stack, styles.grow]}>
                    <Text style={styles.label}>Duración en horas</Text>
                    <TextInput
                        style={[styles.field, local.input]}
                        keyboardType="numeric"
                        placeholder="Ej. 2"
                        placeholderTextColor={colors.muted}
                        value={duracion}
                        onChangeText={setDuracion}
                    />
                </View>
                <View style={[styles.stack, styles.grow]}>
                    <Text style={styles.label}>Recibirás</Text>
                    <View style={[styles.field, local.highlight]}>
                        <Text style={[styles.credit, styles.grow]}>{credits(horasPreview)}</Text>
                    </View>
                </View>
            </View>

            <View style={local.tip}>
                <Text style={styles.credit}>1 hora = 1 crédito</Text>
                <Text style={styles.small}>Recibirás los créditos al completar el servicio.</Text>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable accessibilityRole="button" onPress={publicar} disabled={guardando} style={styles.action}>
                <Image source={icons.plus} accessible={false} />
                <Text style={styles.actionText}>{guardando ? 'Publicando...' : 'Publicar servicio'}</Text>
            </Pressable>
        </UserLayout>
    );
}

const local = StyleSheet.create({
    columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    highlight: { backgroundColor: colors.mint, borderColor: colors.mint },
    tip: { padding: 14, gap: 4, marginVertical: 4 },
    input: { color: colors.text },
});
