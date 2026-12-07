import type { ComponentType } from 'react';
import { useLocalSearchParams, usePathname, useRouter } from 'expo-router';
import { useSession } from './Session';
import { routes } from './routes';

function tabPath(pathname: string) {
    return pathname.split('/').slice(0, 3).join('/');
}

type RouteData = Readonly<Record<string, unknown>>;
type OpenScreen = (key: string, params?: RouteData) => void;

interface ScreenNavigation {
    onOpen: OpenScreen;
    navigate: OpenScreen;
    onBack: OpenScreen;
}

export function createScreenRoute(Screen: ComponentType<ScreenNavigation>, defaults: RouteData = {}) {
    return function ScreenRoute() {
        const router = useRouter();
        const pathname = usePathname();
        const { state } = useLocalSearchParams();
        const { saveRouteData, getRouteData, currentUser, setCurrentUser, logout } = useSession();
        const data = typeof state === 'string' ? getRouteData(state) : undefined;

        function open(key: string, params: RouteData = {}) {
            const destination = Object.entries(routes).find(([name]) => name === key)?.[1];
            if (!destination) return;
            const href = Object.keys(params).length
                ? { pathname: destination, params: { state: saveRouteData(params) } }
                : destination;
            if (destination === tabPath(pathname) && destination !== pathname) {
                router.dismissTo(href);
            } else {
                router.navigate(href);
            }
        }

        function goBack(fallback: string, params?: RouteData) {
            if (router.canGoBack()) router.back();
            else open(fallback, params);
        }

        return (
            <Screen
                key={typeof state === 'string' ? state : undefined}
                {...defaults}
                {...data}
                currentUser={currentUser}
                onUpdateUser={setCurrentUser}
                onLogout={logout}
                onOpen={open}
                navigate={open}
                onBack={goBack}
            />
        );
    };
}
