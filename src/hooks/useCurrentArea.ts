import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import type { Coordinates } from '../lib/geo';

export type CurrentArea = {
  position: Coordinates | null;
  /** ISO 3166-1 alpha-2 code of the country the user is in, when it could be determined. */
  countryCode: string | null;
  countryName: string | null;
};

/** Finds where the user is once, to restrict and bias address suggestions. */
export function useCurrentArea(enabled = true): CurrentArea {
  const [area, setArea] = useState<CurrentArea>({ position: null, countryCode: null, countryName: null });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      try {
        const location =
          (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 })) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        const position = { latitude: location.coords.latitude, longitude: location.coords.longitude };
        if (cancelled) return;
        setArea((current) => ({ ...current, position }));

        const [address] = await Location.reverseGeocodeAsync(position);
        if (cancelled) return;
        setArea({ position, countryCode: address?.isoCountryCode ?? null, countryName: address?.country ?? null });
      } catch (error) {
        console.warn('[area] could not determine current country; suggestions will not be filtered', error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return area;
}
