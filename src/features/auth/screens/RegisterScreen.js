import { useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import AuthLayout from '../layouts/AuthLayout';
import { colors, styles } from '../styles';
import { crearUsuario } from '../../../repositories/usuariosRepository';

const arrow = require('../../../../assets/participant/arrow.png');
const termsCheck = require('../../../../assets/auth/terms-check.png');

export default function RegisterScreen({ onSignIn }) {
    const [nombreCompleto, setNombreCompleto] = useState('');
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        if (!nombreCompleto.trim() || !correo.trim() || !contrasena || !confirmar) {
            setError('Todos los campos son obligatorios.');
            return;
        }
        if (contrasena.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (contrasena !== confirmar) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        const partes = nombreCompleto.trim().split(/\s+/);
        const nombre = partes[0];
        const apellidoPaterno = partes[1] || 'Estudiante';
        const apellidoMaterno = partes.slice(2).join(' ') || null;

        setGuardando(true);
        setError('');
        try {
            await crearUsuario({
                id_rol: 2,
                nombre,
                apellido_paterno: apellidoPaterno,
                apellido_materno: apellidoMaterno,
                correo,
                contrasena_hash: contrasena,
                estado: 'Activo',
            });
            Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión con tu correo.');
            if (onSignIn) onSignIn();
        } catch (e) {
            if (String(e).includes('UNIQUE')) {
                setError('Ya existe una cuenta registrada con ese correo.');
            } else {
                setError('No se pudo registrar la cuenta.');
            }
        } finally {
            setGuardando(false);
        }
    };

    return (
        <AuthLayout compact>
            <View style={styles.heading}>
                <Text style={styles.description}>Registra tus datos para empezar a intercambiar.</Text>
            </View>
            <View style={styles.registerForm}>
                <View style={styles.field}>
                    <Text style={styles.label}>Nombre completo</Text>
                    <TextInput
                        accessibilityLabel="Nombre completo"
                        autoCapitalize="words"
                        autoCorrect={false}
                        placeholder="Ingresa tu nombre completo"
                        placeholderTextColor={colors.muted}
                        value={nombreCompleto}
                        onChangeText={setNombreCompleto}
                        style={styles.input}
                    />
                </View>
                <View style={styles.field}>
                    <Text style={styles.label}>Correo electrónico</Text>
                    <TextInput
                        accessibilityLabel="Correo electrónico"
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        placeholder="Ingresa tu correo"
                        placeholderTextColor={colors.muted}
                        value={correo}
                        onChangeText={setCorreo}
                        style={styles.input}
                    />
                </View>
                <View style={styles.field}>
                    <Text style={styles.label}>Contraseña</Text>
                    <TextInput
                        accessibilityLabel="Contraseña"
                        placeholder="Crea una contraseña"
                        placeholderTextColor={colors.muted}
                        secureTextEntry
                        value={contrasena}
                        onChangeText={setContrasena}
                        style={styles.input}
                    />
                </View>
                <View style={styles.field}>
                    <Text style={styles.label}>Confirmar contraseña</Text>
                    <TextInput
                        accessibilityLabel="Confirmar contraseña"
                        placeholder="Repite tu contraseña"
                        placeholderTextColor={colors.muted}
                        secureTextEntry
                        value={confirmar}
                        onChangeText={setConfirmar}
                        style={styles.input}
                    />
                </View>
                <Text style={styles.hint}>Usa al menos 6 caracteres.</Text>
            </View>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <View style={styles.terms}>
                <Image source={termsCheck} accessible={false} />
                <Text style={styles.termsText}>
                    Acepto los <Text style={styles.termsLink}>términos de uso</Text> y el compromiso de respeto de la comunidad.
                </Text>
            </View>
            <Pressable accessibilityRole="button" onPress={handleRegister} disabled={guardando} style={styles.button}>
                <Image source={arrow} accessible={false} />
                <Text style={styles.buttonText}>{guardando ? 'Creando cuenta...' : 'Crear cuenta'}</Text>
            </Pressable>
            <Pressable accessibilityRole="link" accessibilityLabel="Iniciar sesión" hitSlop={12}
                onPress={onSignIn} style={styles.accountLink}>
                <Text style={styles.footer}>¿Ya tienes cuenta? <Text style={styles.link}>Iniciar sesión</Text></Text>
            </Pressable>
        </AuthLayout>
    );
}
