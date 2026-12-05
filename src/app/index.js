import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoginScreen from '../features/auth/screens/LoginScreen';
import { useSession } from '../navigation/Session';

export default function LoginRoute() {
    const router = useRouter();
    const { login, role } = useSession();

    if (role === 'user') return <Redirect href="/participante/inicio" />;
    if (role === 'admin') return <Redirect href="/admin/inicio" />;

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <LoginScreen onLogin={login} onRegister={() => router.push('/registro')} />
        </SafeAreaView>
    );
}
