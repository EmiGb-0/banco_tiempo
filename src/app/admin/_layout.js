import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';

const tabs = [
    ['inicio', 'Inicio', '⌂'],
    ['reportes', 'Reportes', '▥'],
    ['dashboard', 'Dashboard', '▣'],
    ['creditos', 'Créditos', '◷'],
    ['categorias', 'Categorías', '□'],
    ['usuarios', 'Usuarios', '☺'],
];

export default function AdminTabs() {
    return (
        <Tabs initialRouteName="inicio" screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#16805f',
            tabBarInactiveTintColor: '#64748b',
        }}>
            {tabs.map(([name, title, icon]) => (
                <Tabs.Screen key={name} name={name} options={{
                    title,
                    tabBarIcon: ({ color }) => <Text aria-hidden style={{ color, fontSize: 22 }}>{icon}</Text>,
                }} />
            ))}
        </Tabs>
    );
}
