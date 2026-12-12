import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import type { Coordinates } from '../lib/geo';

const LAST_KNOWN_MAX_AGE_MS = 2 * 60 * 1000;
const LAST_KNOWN_MAX_ACCURACY_M = 100;

export type DevicePosition = Coordinates & {
  /** Horizontal accuracy radius in meters, when the platform reports it. */
  accuracy: number | null;
};

export function useDevicePosition(enabled: boolean) {
  const [position, setPosition] = useState<DevicePosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    // Show a recent cached fix right away while the GPS warms up; the watch below replaces it.
    Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS, requiredAccuracy: LAST_KNOWN_MAX_ACCURACY_M })
      .then((last) => {
        if (cancelled || !last) return;
        setPosition((current) =>
          current ?? { latitude: last.coords.latitude, longitude: last.coords.longitude, accuracy: last.coords.accuracy ?? null },
        );
      })
      .catch((err: unknown) => console.warn('[position] no cached position available', err));

    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 1, timeInterval: 1000 },
      ({ coords }) => {
        setError(null);
        setPosition({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy ?? null });
      },
      (message) => {
        console.error('[position] watch error', message);
        setError(message);
      },
    )
      .then((sub) => {
        if (cancelled) sub.remove();
        else subscription = sub;
      })
      .catch((err: unknown) => {
        console.error('[position] could not start watching', err);
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled]);

  return { position, error };
}
