import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import RegisterScreen from '../features/auth/screens/RegisterScreen';

export default function RegistrationRoute() {
    const router = useRouter();

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <RegisterScreen onSignIn={() => router.dismissTo('/')} />
        </SafeAreaView>
    );
}
