import { usePathname, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Image, StyleSheet, View } from 'react-native';
import { icons } from '../../features/user/images';
import { colors } from '../../features/user/styles';
import { screenTitles } from '../../navigation/routes';

const tabs = [
    ['inicio', 'Inicio', 'home'],
    ['explorar', 'Explorar', 'explore'],
    ['crear', 'Crear', 'create'],
    ['favoritos', 'Favoritos', 'favorites'],
    ['perfil', 'Perfil', 'profile'],
];

export default function ParticipantTabs() {
    const router = useRouter();
    const pathname = usePathname();
    const hideBar = Object.hasOwn(screenTitles, pathname);

    return (
        <Tabs initialRouteName="inicio" backBehavior="history" screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#16805f',
            tabBarInactiveTintColor: colors.muted,
            tabBarStyle: hideBar ? styles.hidden : undefined,
        }}>
            {tabs.map(([name, title, icon]) => (
                <Tabs.Screen key={name} name={name} listeners={{
                    tabPress: (event) => {
                        event.preventDefault();
                        router.navigate('/participante/' + name);
                    },
                }} options={{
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
