import { Image, Pressable, StyleSheet } from 'react-native';
import { icons } from '../features/user/images';

export default function StackBackButton({ onPress }: { onPress: () => void }) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={onPress}
            style={styles.button}
        >
            <Image source={icons.back} accessible={false} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
