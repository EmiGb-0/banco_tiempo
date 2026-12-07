import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { credits } from '../services';
import { colors, styles } from '../styles';
import { obtenerCategorias } from '../../../repositories/categoriasRepository';
import { crearServicio } from '../../../repositories/serviciosRepository';
import { obtenerHabilidadesUsuario } from '../../../repositories/habilidadesRepository';

export default function CreateServiceScreen({ onOpen, currentUser }) {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [idCategoria, setIdCategoria] = useState(1);
    const [modalidad, setModalidad] = useState('Virtual');
    const [duracion, setDuracion] = useState('2');
    const [categorias, setCategorias] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [habilidades, setHabilidades] = useState([]);
    const [habilidadesSeleccionadas, setHabilidadesSeleccionadas] = useState([]);
    const [diasSeleccionados, setDiasSeleccionados] = useState([]);
    const [horaInicio, setHoraInicio] = useState('09:00');
    const [horaFin, setHoraFin] = useState('17:00');
    const dias = [{ id: 1, nombre: 'Lun' }, { id: 2, nombre: 'Mar' }, { id: 3, nombre: 'Mié' }, { id: 4, nombre: 'Jue' }, { id: 5, nombre: 'Vie' }, { id: 6, nombre: 'Sáb' }, { id: 7, nombre: 'Dom' }];

    useEffect(() => {
        if (currentUser?.id_usuario) {
            obtenerHabilidadesUsuario(currentUser.id_usuario).then(setHabilidades).catch((e) => console.error('Error al cargar habilidades:', e));
        }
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
        if (!Number.isInteger(horasNum) || horasNum <= 0) {
            setError('La duración debe ser un número entero de horas mayor a 0.');
            return;
        }

        if (!currentUser?.id_usuario) { setError('Tu sesión no está disponible. Vuelve a iniciar sesión.'); return; }
        setGuardando(true);
        setError('');
        try {
            await crearServicio({
                id_usuario: currentUser?.id_usuario,
                id_categoria: idCategoria,
                titulo,
                descripcion,
                duracion_estimada: horasNum,
                modalidad,
                ids_habilidades: habilidadesSeleccionadas,
                disponibilidad: diasSeleccionados.map((dia) => ({ dia_semana: dia, hora_inicio: horaInicio, hora_fin: horaFin })),
            });
            setTitulo('');
            setDescripcion('');
            Alert.alert('Servicio publicado', 'Tu servicio se publicó correctamente.');
            onOpen('servicePublished');
        } catch (e) {
            setError(e?.message || 'No se pudo publicar el servicio.');
            onOpen('publishError');
        } finally {
            setGuardando(false);
        }
    };

    const horasPreview = Number.isInteger(Number(duracion)) && Number(duracion) > 0 ? Number(duracion) : 0;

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
                <Text style={styles.label}>Habilidades relacionadas · opcional</Text>
                {habilidades.length ? <View style={styles.wrap}>{habilidades.map((h) => {
                    const seleccionada = habilidadesSeleccionadas.includes(h.id_habilidad);
                    return <Pressable key={h.id_habilidad} onPress={() => setHabilidadesSeleccionadas((actuales) => seleccionada ? actuales.filter((id) => id !== h.id_habilidad) : [...actuales, h.id_habilidad])} style={[styles.chip, seleccionada && styles.selected]}><Text style={[styles.small, seleccionada && styles.white]}>{h.nombre}</Text></Pressable>;
                })}</View> : <Text style={styles.small}>Registra habilidades en tu perfil para poder relacionarlas con el servicio.</Text>}
            </View>

            <View style={styles.stack}>
                <Text style={styles.label}>Disponibilidad · opcional</Text>
                <Text style={styles.small}>Selecciona los días en los que puedes ofrecer el servicio.</Text>
                <View style={styles.wrap}>{dias.map((dia) => {
                    const seleccionado = diasSeleccionados.includes(dia.id);
                    return <Pressable key={dia.id} onPress={() => setDiasSeleccionados((actuales) => seleccionado ? actuales.filter((id) => id !== dia.id) : [...actuales, dia.id])} style={[styles.chip, seleccionado && styles.selected]}><Text style={[styles.small, seleccionado && styles.white]}>{dia.nombre}</Text></Pressable>;
                })}</View>
                {diasSeleccionados.length ? <View style={local.columns}>
                    <View style={[styles.stack, styles.grow]}><Text style={styles.small}>Desde</Text><TextInput style={[styles.field, local.input]} value={horaInicio} onChangeText={setHoraInicio} placeholder="09:00" /></View>
                    <View style={[styles.stack, styles.grow]}><Text style={styles.small}>Hasta</Text><TextInput style={[styles.field, local.input]} value={horaFin} onChangeText={setHoraFin} placeholder="17:00" /></View>
                </View> : null}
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
                        keyboardType="number-pad"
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
