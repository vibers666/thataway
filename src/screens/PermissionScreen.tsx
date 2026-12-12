import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PermissionState } from '../hooks/useLocationPermission';
import { colors } from '../theme';

type Props = {
  state: Exclude<PermissionState, 'granted' | 'checking'>;
  onRetry: () => void;
};

export function PermissionScreen({ state, onRetry }: Props) {
  const message =
    state === 'services-off'
      ? 'Location services are turned off. Turn them on so the compass can find you.'
      : 'Thataway needs your location to point toward your destination.';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location needed</Text>
      <Text style={styles.message}>{message}</Text>
      <Pressable style={styles.button} onPress={onRetry} accessibilityRole="button">
        <Text style={styles.buttonText}>TRY AGAIN</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openSettings()} style={styles.link} accessibilityRole="button" hitSlop={12}>
        <Text style={styles.linkText}>OPEN SETTINGS</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  message: { color: colors.textMuted, fontSize: 15, marginTop: 8, marginBottom: 28 },
  button: { alignItems: 'center', justifyContent: 'center', height: 52, borderRadius: 12, backgroundColor: colors.accent },
  buttonText: { color: colors.text, fontSize: 15, fontWeight: '800', letterSpacing: 1.4 },
  link: { alignSelf: 'center', marginTop: 20, paddingVertical: 8 },
  linkText: { color: colors.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1.4 },
});
