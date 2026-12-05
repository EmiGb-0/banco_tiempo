import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider, useSession } from '../navigation/Session';

function RootStack() {
    const { role } = useSession();
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Protected guard={role === null}>
                <Stack.Screen name="registro" />
            </Stack.Protected>
            <Stack.Protected guard={role === 'user'}>
                <Stack.Screen name="participante" />
            </Stack.Protected>
            <Stack.Protected guard={role === 'admin'}>
                <Stack.Screen name="admin" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <SessionProvider>
            <StatusBar style="auto" />
            <RootStack />
        </SessionProvider>
    );
}
