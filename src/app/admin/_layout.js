import { usePathname, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';
import { screenTitles } from '../../navigation/routes';

const tabs = [
    ['inicio', 'Inicio', '⌂'],
    ['reportes', 'Reportes', '▥'],
    ['dashboard', 'Dashboard', '▣'],
    ['creditos', 'Créditos', '◷'],
    ['categorias', 'Categorías', '□'],
    ['usuarios', 'Usuarios', '○'],
];

export default function AdminTabs() {
    const router = useRouter();
    const hideBar = Object.hasOwn(screenTitles, usePathname());

    return (
        <Tabs initialRouteName="inicio" backBehavior="history" screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#16805f',
            tabBarInactiveTintColor: '#64748b',
            tabBarStyle: hideBar ? { display: 'none' } : undefined,
        }}>
            {tabs.map(([name, title, icon]) => (
                <Tabs.Screen key={name} name={name} listeners={{
                    tabPress: (event) => {
                        event.preventDefault();
                        router.navigate('/admin/' + name);
                    },
                }} options={{
                    title,
                    tabBarIcon: ({ color }) => <Text aria-hidden style={{ color, fontSize: 22 }}>{icon}</Text>,
                }} />
            ))}
        </Tabs>
    );
}
