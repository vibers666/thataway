import { Pressable, StyleSheet } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { colors } from '../theme';

type Props = {
  onPress: () => void;
};

export function CancelButton({ onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Cancel route"
    >
      <Svg width={18} height={18} viewBox="0 0 18 18">
        <Line x1={3} y1={3} x2={15} y2={15} stroke={colors.accent} strokeWidth={2.5} strokeLinecap="round" />
        <Line x1={15} y1={3} x2={3} y2={15} stroke={colors.accent} strokeWidth={2.5} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 4 },
  pressed: { opacity: 0.5 },
});
