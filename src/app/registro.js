import { Stack, useRouter } from 'expo-router';
import RegisterScreen from '../features/auth/screens/RegisterScreen';
import StackBackButton from '../navigation/StackBackButton';

export default function RegistrationRoute() {
    const router = useRouter();

    return (
        <>
            <Stack.Screen options={{
                title: 'Crea tu cuenta',
                headerShown: true,
                headerBackVisible: false,
                headerShadowVisible: false,
                headerLeft: () => <StackBackButton onPress={() => router.dismissTo('/')} />,
            }} />
            <RegisterScreen onSignIn={() => router.dismissTo('/')} />
        </>
    );
}
