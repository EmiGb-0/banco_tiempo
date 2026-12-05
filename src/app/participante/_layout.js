import { usePathname } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Image, StyleSheet, View } from 'react-native';
import { icons } from '../../features/user/images';
import { colors } from '../../features/user/styles';

const tabs = [
    ['inicio', 'Inicio', 'home'],
    ['explorar', 'Explorar', 'explore'],
    ['crear', 'Crear', 'create'],
    ['favoritos', 'Favoritos', 'favorites'],
    ['perfil', 'Perfil', 'profile'],
];

export default function ParticipantTabs() {
    const pathname = usePathname();
    const hideBar = pathname === '/participante/perfil/rate-exchange';

    return (
        <Tabs initialRouteName="inicio" screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#16805f',
            tabBarInactiveTintColor: colors.muted,
            tabBarStyle: hideBar ? styles.hidden : undefined,
        }}>
            {tabs.map(([name, title, icon]) => (
                <Tabs.Screen key={name} name={name} options={{
                    title,
                    tabBarIcon: ({ focused }) => (
                        <View style={[styles.indicator, focused && styles.active]}>
                            <Image source={icons[focused ? icon + 'On' : icon]} accessible={false} />
                        </View>
                    ),
                }} />
            ))}
        </Tabs>
    );
}

const styles = StyleSheet.create({
    indicator: { width: 48, height: 29, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    active: { backgroundColor: colors.mint },
    hidden: { display: 'none' },
});
