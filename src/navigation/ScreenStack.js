import { Stack, useRouter } from 'expo-router';
import { Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { icons } from '../features/user/images';
import { routes, screenTitles } from './routes';
import { useSession } from './Session';
import StackBackButton from './StackBackButton';

function getTitle(path, title, data) {
    if (path === routes.categoryDetail) return data?.category?.name ?? title;
    if (path === routes.createCategory && data?.categoria) return 'Editar categoría';
    return title;
}

export default function ScreenStack() {
    const { top } = useSafeAreaInsets();
    const router = useRouter();
    const { getRouteData } = useSession();

    return (
        <Stack screenOptions={({ route }) => {
            const entry = Object.entries(screenTitles)
                .find(([path]) => path.endsWith('/' + route.name));
            if (!entry) return { headerShown: false };

            const [path, title] = entry;
            const { state } = route.params ?? {};
            const data = typeof state === 'string' ? getRouteData(state) : undefined;
            const showHeart = path === routes.viewService || path === routes.savedService;

            return {
                title: getTitle(path, title, data),
                headerBackVisible: false,
                headerShadowVisible: false,
                headerLeft: () => (
                    <StackBackButton onPress={() => {
                        if (router.canGoBack()) router.back();
                        else router.replace(path.slice(0, path.lastIndexOf('/')));
                    }} />
                ),
                headerRight: showHeart ? () => <Image source={icons.heart} accessible={false} /> : undefined,
            };
        }}>
            <Stack.Screen
                name="index"
                options={{ headerShown: false, contentStyle: { paddingTop: top } }}
            />
        </Stack>
    );
}
