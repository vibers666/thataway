import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';

import { smoothAngle } from '../lib/geo';

/** Weight of each new compass sample; lower is steadier but slower to react. */
const SMOOTHING_FACTOR = 0.25;

export type DeviceHeading = {
  /** Degrees clockwise from true north (falls back to magnetic north when true north is unavailable). */
  degrees: number;
  /** 0 (uncalibrated) to 3 (high accuracy), as reported by the platform. */
  calibration: number;
};

export function useDeviceHeading(enabled: boolean) {
  const [heading, setHeading] = useState<DeviceHeading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const smoothed = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    Location.watchHeadingAsync(
      ({ trueHeading, magHeading, accuracy }) => {
        const raw = trueHeading >= 0 ? trueHeading : magHeading;
        smoothed.current = smoothAngle(smoothed.current, raw, SMOOTHING_FACTOR);
        setHeading({ degrees: smoothed.current, calibration: accuracy });
      },
      (message) => {
        console.error('[heading] watch error', message);
        setError(message);
      },
    )
      .then((sub) => {
        if (cancelled) sub.remove();
        else subscription = sub;
      })
      .catch((err: unknown) => {
        console.error('[heading] could not start watching', err);
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
      subscription?.remove();
      smoothed.current = null;
    };
  }, [enabled]);

  return { heading, error };
}
