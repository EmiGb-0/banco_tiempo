
import React, { useEffect, useState } from 'react';

import {
    Image,
    Pressable,
    Text,
    View,
    ActivityIndicator,
    Alert
} from 'react-native';

import UserLayout from '../layouts/UserLayout';
import { icons } from '../images';
import { styles } from '../styles';

import {
    obtenerHabilidadesUsuario,
    eliminarHabilidadUsuario
} from '../../../repositories/habilidadesRepository';

export default function SkillsScreen({ onOpen, idUsuario }) {

    const [skills, setSkills] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Consultar habilidades del usuario
    const cargarHabilidades = async () => {
        try {
            const datos = await obtenerHabilidadesUsuario(idUsuario);
            setSkills(datos);
        } catch (error) {
            console.error('Error al consultar habilidades:', error);
            Alert.alert('Error', 'No se pudieron cargar las habilidades.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        if (idUsuario) {
            cargarHabilidades();
        } else {
            setCargando(false);
        }
    }, [idUsuario]);

    // Eliminar una habilidad del usuario
    const eliminarSkill = (skill) => {
        Alert.alert(
            'Eliminar habilidad',
            `¿Deseas eliminar ${skill.nombre} de tus habilidades?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await eliminarHabilidadUsuario(
                                idUsuario,
                                skill.id_habilidad
                            );

                            await cargarHabilidades();

                            Alert.alert(
                                'Habilidad eliminada',
                                'Se eliminó de tu lista correctamente.'
                            );
                        } catch (error) {
                            console.error(error);
                            Alert.alert(
                                'Error',
                                'No se pudo eliminar la habilidad.'
                            );
                        }
                    }
                }
            ]
        );
    };

    return (
        <UserLayout>

            <Text style={styles.muted}>
                Talentos que puedes compartir en tus servicios.
            </Text>

            {cargando ? (

                <ActivityIndicator
                    size="large"
                    color="#16805f"
                    style={{ marginVertical: 30 }}
                />

            ) : (

                <>
                    {skills.length > 0 ? (

                        skills.map((skill) => (

                            <View
                                key={skill.id_habilidad}
                                style={[styles.card, styles.padded]}
                            >

                                <Text style={styles.caption}>
                                    {skill.categoria}
                                </Text>

                                <Text style={styles.label}>
                                    {skill.nombre}
                                </Text>

                                <Text style={styles.small}>
                                    {skill.descripcion}
                                </Text>

                                <View style={styles.wrap}>

                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>
                                            {skill.nivel}
                                        </Text>
                                    </View>

                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => onOpen(
                                            'editSkill',
                                            { skill, idUsuario }
                                        )}
                                        style={styles.link}
                                    >
                                        <Text style={styles.accent}>
                                            Editar
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => eliminarSkill(skill)}
                                        style={styles.link}
                                    >
                                        <Image
                                            source={icons.trash}
                                            accessible={false}
                                        />
                                        <Text style={styles.small}>
                                            Eliminar
                                        </Text>
                                    </Pressable>

                                </View>

                            </View>

                        ))

                    ) : (

                        <View style={[styles.card, styles.padded]}>
                            <Text style={styles.small}>
                                Todavía no tienes habilidades registradas.
                            </Text>
                        </View>

                    )}
                </>

            )}

            <Pressable
                accessibilityRole="button"
                onPress={() => onOpen('addSkill', { idUsuario })}
                style={styles.action}
            >
                <Image
                    source={icons.plus}
                    accessible={false}
                />

                <Text style={styles.actionText}>
                    Registrar habilidad
                </Text>
            </Pressable>

        </UserLayout>
    );
}
