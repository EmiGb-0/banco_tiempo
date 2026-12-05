import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { camera, credits } from '../services';
import { colors, styles } from '../styles';
import { obtenerCategorias } from '../../../repositories/categoriasRepository';
import { actualizarServicio, obtenerServicio } from '../../../repositories/serviciosRepository';

export default function EditServiceScreen({ onBack, servicio: servicioInicial }) {
    const [idServicio, setIdServicio] = useState(servicioInicial?.id_servicio || null);
    const [titulo, setTitulo] = useState(servicioInicial?.titulo || '');
    const [descripcion, setDescripcion] = useState(servicioInicial?.descripcion || '');
    const [idCategoria, setIdCategoria] = useState(servicioInicial?.id_categoria || 1);
    const [modalidad, setModalidad] = useState(servicioInicial?.modalidad || 'Presencial');
    const [duracion, setDuracion] = useState(
        servicioInicial?.duracion_estimada ? String(servicioInicial.duracion_estimada) : '2'
    );
    const [categorias, setCategorias] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        async function cargarDatos() {
            const listaCat = await obtenerCategorias('');
            setCategorias(listaCat);

            if (!servicioInicial) {
                const primero = await obtenerServicio();
                if (primero) {
                    setIdServicio(primero.id_servicio);
                    setTitulo(primero.titulo);
                    setDescripcion(primero.descripcion);
                    setIdCategoria(primero.id_categoria);
                    setModalidad(primero.modalidad);
                    setDuracion(String(primero.duracion_estimada));
                }
            }
        }
        cargarDatos();
    }, [servicioInicial]);

    const guardarCambios = async () => {
        if (!titulo.trim() || !descripcion.trim() || !duracion.trim()) {
            setMensaje('Título, descripción y duración son obligatorios.');
            Alert.alert('Campos incompletos', 'Título, descripción y duración son obligatorios.');
            return;
        }

        const horasNum = Number(duracion);
        if (Number.isNaN(horasNum) || horasNum <= 0) {
            setMensaje('La duración debe ser un número mayor a 0.');
            Alert.alert('Duración inválida', 'La duración debe ser un número mayor a 0.');
            return;
        }

        setGuardando(true);
        setMensaje('');
        try {
            await actualizarServicio(idServicio, {
                titulo,
                descripcion,
                id_categoria: idCategoria,
                modalidad,
                duracion_estimada: horasNum,
            });
            Alert.alert('Servicio actualizado', 'Los cambios se guardaron en SQLite.');
            onBack('manageService', { idServicio });
        } catch {
            setMensaje('No se pudieron guardar los cambios.');
            Alert.alert('Error', 'No se pudieron guardar los cambios.');
        } finally {
            setGuardando(false);
        }
    };

    const horasPreview = Number(duracion) > 0 ? Number(duracion) : 0;

    return (
        <UserLayout contentStyle={{ gap: 9 }}>
            <Text accessibilityRole="header" style={styles.title}>Editar servicio</Text>

            <View style={styles.stack}>
                <Text style={styles.label}>Título del servicio</Text>
                <TextInput
                    style={[styles.field, local.inputText]}
                    value={titulo}
                    onChangeText={setTitulo}
                    placeholder="Título del servicio"
                    placeholderTextColor={colors.muted}
                />
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Descripción</Text>
                <TextInput
                    style={[styles.field, styles.multiline, local.inputText]}
                    value={descripcion}
                    onChangeText={setDescripcion}
                    placeholder="Describe el servicio"
                    placeholderTextColor={colors.muted}
                    multiline
                />
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Categoría</Text>
                <View style={styles.wrap}>
                    {categorias.map((c) => {
                        const activa = c.id_categoria === idCategoria;
                        return (
                            <Pressable
                                key={c.id_categoria}
                                onPress={() => setIdCategoria(c.id_categoria)}
                                style={[styles.chip, activa && styles.selected]}
                            >
                                <Text style={[styles.small, activa && styles.white]}>{c.nombre}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Modalidad</Text>
                <View style={styles.wrap}>
                    {['Virtual', 'Presencial'].map((m) => {
                        const activa = modalidad === m;
                        return (
                            <Pressable
                                key={m}
                                onPress={() => setModalidad(m)}
                                style={[styles.chip, activa && styles.selected]}
                            >
                                <Text style={[styles.small, activa && styles.white]}>{m}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={local.columns}>
                <View style={[styles.stack, styles.grow]}>
                    <Text style={styles.label}>Duración en horas</Text>
                    <TextInput
                        style={[styles.field, local.inputText]}
                        value={duracion}
                        onChangeText={setDuracion}
                        keyboardType="numeric"
                        placeholder="Ej. 2"
                        placeholderTextColor={colors.muted}
                    />
                </View>
                <View style={[styles.stack, styles.grow]}>
                    <Text style={styles.label}>Recibirás · automático</Text>
                    <View style={[styles.field, local.highlight]}>
                        <Text style={styles.accent}>{credits(horasPreview)}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Imagen del servicio</Text>
                <View style={[styles.field, local.upload]}>
                    <Image source={camera.photo} accessible={false} style={local.thumbnail} />
                    <Text style={[styles.accent, local.changePhoto]}>Imagen del servicio</Text>
                </View>
            </View>

            {mensaje ? <Text style={styles.error}>{mensaje}</Text> : null}

            <Pressable
                accessibilityRole="button"
                onPress={guardarCambios}
                disabled={guardando}
                style={styles.action}
            >
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>
                    {guardando ? 'Guardando...' : 'Guardar cambios'}
                </Text>
            </Pressable>

            <Pressable
                accessibilityRole="button"
                onPress={() => onBack('manageService', { idServicio })}
                style={[styles.action, styles.outline]}
            >
                <Text style={[styles.actionText, styles.outlineText]}>Cancelar</Text>
            </Pressable>
        </UserLayout>
    );
}

const local = StyleSheet.create({
    columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    highlight: { backgroundColor: colors.mint, borderColor: colors.mint },
    upload: { minHeight: 56, paddingHorizontal: 7 },
    thumbnail: { width: 48, height: 40, borderRadius: 8 },
    changePhoto: { flex: 1, textAlign: 'center', marginRight: 48 },
    inputText: { color: colors.text },
});
