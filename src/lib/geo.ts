export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type DistanceUnit = 'metric' | 'imperial';

const EARTH_RADIUS_METERS = 6_371_008.8;
const METERS_PER_FOOT = 0.3048;
const FEET_PER_MILE = 5280;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export function normalizeDegrees(degrees: number): number {
  const normalized = degrees % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

/** Great-circle distance in meters (haversine formula). */
export function distanceInMeters(from: Coordinates, to: Coordinates): number {
  const phi1 = toRadians(from.latitude);
  const phi2 = toRadians(to.latitude);
  const deltaPhi = toRadians(to.latitude - from.latitude);
  const deltaLambda = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Initial bearing from `from` to `to`, in degrees clockwise from true north (0–360). */
export function bearingInDegrees(from: Coordinates, to: Coordinates): number {
  const phi1 = toRadians(from.latitude);
  const phi2 = toRadians(to.latitude);
  const deltaLambda = toRadians(to.longitude - from.longitude);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  return normalizeDegrees(toDegrees(Math.atan2(y, x)));
}

/** Signed shortest rotation from `from` to `to`, in the range (-180, 180]. */
export function shortestAngleDelta(from: number, to: number): number {
  const delta = normalizeDegrees(to - from);
  return delta > 180 ? delta - 360 : delta;
}

/**
 * Exponential smoothing for angles that handles the 359° → 0° wrap.
 * `factor` is the weight of the new sample (0 keeps the old value, 1 takes the new one).
 */
export function smoothAngle(previous: number | null, next: number, factor: number): number {
  if (previous === null) return normalizeDegrees(next);
  return normalizeDegrees(previous + shortestAngleDelta(previous, next) * factor);
}

export function formatDistance(meters: number, unit: DistanceUnit): string {
  if (unit === 'imperial') {
    const feet = meters / METERS_PER_FOOT;
    if (feet < 1000) return `${Math.round(feet)}ft`;
    const miles = feet / FEET_PER_MILE;
    return `${miles < 10 ? miles.toFixed(1) : Math.round(miles).toLocaleString('en-US')}mi`;
  }

  if (meters < 1000) return `${Math.round(meters)}m`;
  const kilometers = meters / 1000;
  return `${kilometers < 10 ? kilometers.toFixed(1) : Math.round(kilometers).toLocaleString('en-US')}km`;
}

export function formatDegrees(degrees: number): string {
  return `${Math.round(normalizeDegrees(degrees)) % 360}°`;
}
