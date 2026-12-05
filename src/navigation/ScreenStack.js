import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenTitles } from './routes';

export default function ScreenStack() {
    const { top } = useSafeAreaInsets();

    return (
        <Stack screenOptions={({ route }) => {
            // Expo Router assigns each file route a qualified screen name.
            const qualifiedName = route.name;
            const title = Object.entries(screenTitles)
                .find(([path]) => path.endsWith('/' + qualifiedName))?.[1];
            return { title, headerBackTitle: 'Volver', headerShadowVisible: false };
        }}>
            <Stack.Screen
                name="index"
                options={{ headerShown: false, contentStyle: { paddingTop: top } }}
            />
        </Stack>
    );
}
