import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

export type PermissionState = 'checking' | 'granted' | 'denied' | 'services-off';

export function useLocationPermission() {
  const [state, setState] = useState<PermissionState>('checking');

  const request = useCallback(async () => {
    setState('checking');
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        setState('denied');
        return;
      }
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      setState(servicesEnabled ? 'granted' : 'services-off');
    } catch (error) {
      console.error('[permission] failed to request location permission', error);
      setState('denied');
    }
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { state, request };
}
