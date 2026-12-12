import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  label: string;
  /** `null` shows a loading spinner. */
  value: string | null;
  highlight?: boolean;
  onPress?: () => void;
};

export function StatCard({ label, value, highlight = false, onPress }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && onPress ? styles.pressed : null]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${label}: ${value ?? 'loading'}`}
    >
      <Text style={styles.label}>{label}</Text>
      {value === null ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={colors.textMuted} />
        </View>
      ) : (
        <Text style={[styles.value, highlight && styles.highlight]}>{value}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.6 },
  label: { color: colors.textMuted, fontSize: 10, fontWeight: '600', letterSpacing: 1.2 },
  value: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  highlight: { color: colors.highlight },
  loading: { height: 22, marginTop: 4, justifyContent: 'center' },
});
