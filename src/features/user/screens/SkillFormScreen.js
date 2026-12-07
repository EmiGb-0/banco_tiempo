import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { colors, styles } from '../styles';
import { obtenerCategorias } from '../../../repositories/categoriasRepository';
import { guardarHabilidadUsuario } from '../../../repositories/habilidadesRepository';

export default function SkillFormScreen({ editing = false, skill, onBack, onOpen, currentUser }) {
    const [nombre, setNombre] = useState(skill?.nombre || skill?.name || '');
    const [descripcion, setDescripcion] = useState(skill?.descripcion || skill?.description || '');
    const [nivel, setNivel] = useState(skill?.nivel || skill?.level || 'Intermedio');
    const [idCategoria, setIdCategoria] = useState(skill?.id_categoria || 1);
    const [categorias, setCategorias] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        obtenerCategorias('')
            .then((lista) => {
                const activas = lista.filter((c) => c.estado === 'Activa');
                setCategorias(activas);
                if (!skill?.id_categoria && activas.length > 0) {
                    setIdCategoria(activas[0].id_categoria);
                }
            })
            .catch(() => {});
    }, []);

    const guardar = async () => {
        if (!currentUser?.id_usuario) { setError('Tu sesión no está disponible. Vuelve a iniciar sesión.'); return; }
        if (!nombre.trim() || !descripcion.trim()) {
            setError('Nombre y descripción son obligatorios.');
            return;
        }
        setGuardando(true);
        setError('');
        try {
            await guardarHabilidadUsuario({
                id_usuario: currentUser?.id_usuario,
                id_habilidad_existente: editing ? skill?.id_habilidad : null,
                id_categoria: idCategoria,
                nombre,
                descripcion,
                nivel,
            });
            Alert.alert('Habilidad guardada', 'Tu habilidad se registró correctamente.');
            onOpen('skills');
        } catch (e) {
            setError(e?.message || 'No se pudo guardar la habilidad.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <UserLayout>
            <Pressable accessibilityRole="button" accessibilityLabel={'Volver'} onPress={() => onBack('skills')} style={styles.row}>
                <Image source={icons.back} accessible={false} />
                <Text style={styles.muted}>Mis habilidades</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>{editing ? 'Editar habilidad' : 'Registrar habilidad'}</Text>
            <View style={styles.stack}>
                <Text style={styles.label}>Nombre de la habilidad</Text>
                <TextInput
                    style={[styles.field, { color: colors.text }]}
                    placeholder="Ej. React Native"
                    placeholderTextColor={colors.muted}
                    value={nombre}
                    onChangeText={setNombre}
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
                <Text style={styles.label}>Nivel</Text>
                <View style={styles.wrap}>
                    {['Básico', 'Intermedio', 'Avanzado'].map((n) => {
                        const sel = n === nivel;
                        return (
                            <Pressable
                                key={n}
                                onPress={() => setNivel(n)}
                                style={[styles.chip, sel && styles.selected]}
                            >
                                <Text style={[styles.small, sel && styles.white]}>{n}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
            <View style={styles.stack}>
                <Text style={styles.label}>Descripción</Text>
                <TextInput
                    style={[styles.field, styles.multiline, { color: colors.text }]}
                    placeholder="Describe qué puedes compartir"
                    placeholderTextColor={colors.muted}
                    value={descripcion}
                    onChangeText={setDescripcion}
                    multiline
                />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable accessibilityRole="button" onPress={guardar} disabled={guardando} style={styles.action}>
                <Image source={icons.arrow} accessible={false} />
                <Text style={styles.actionText}>
                    {guardando ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar habilidad'}
                </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onOpen('skills')} style={[styles.action, styles.outline]}>
                <Text style={[styles.actionText, styles.outlineText]}>Cancelar</Text>
            </Pressable>
        </UserLayout>
    );
}
