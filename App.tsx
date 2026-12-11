import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useLocationPermission } from './src/hooks/useLocationPermission';
import type { Destination } from './src/lib/geocoding';
import { AddressScreen } from './src/screens/AddressScreen';
import { CompassScreen } from './src/screens/CompassScreen';
import { PermissionScreen } from './src/screens/PermissionScreen';
import { colors } from './src/theme';

export default function App() {
  const permission = useLocationPermission();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [editing, setEditing] = useState(false);

  let content;
  if (permission.state === 'checking') {
    content = <ActivityIndicator style={styles.loading} color={colors.text} />;
  } else if (permission.state !== 'granted') {
    content = <PermissionScreen state={permission.state} onRetry={permission.request} />;
  } else if (!destination || editing) {
    content = (
      <AddressScreen
        initialQuery={destination?.query}
        onSelect={(next) => {
          setDestination(next);
          setEditing(false);
        }}
        onCancel={destination ? () => setEditing(false) : undefined}
      />
    );
  } else {
    content = (
      <CompassScreen
        destination={destination}
        onChangeAddress={() => setEditing(true)}
        onCancelRoute={() => setDestination(null)}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {content}
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1 },
});
