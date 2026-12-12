import { describe, expect, it } from '@jest/globals';

import {
  bearingInDegrees,
  distanceInMeters,
  formatDegrees,
  formatDistance,
  normalizeDegrees,
  shortestAngleDelta,
  smoothAngle,
} from './geo';

const SAO_PAULO = { latitude: -23.5505, longitude: -46.6333 };
const RIO_DE_JANEIRO = { latitude: -22.9068, longitude: -43.1729 };
const LONDON = { latitude: 51.5074, longitude: -0.1278 };
const PARIS = { latitude: 48.8566, longitude: 2.3522 };

describe('distanceInMeters', () => {
  it('is zero for the same point', () => {
    expect(distanceInMeters(SAO_PAULO, SAO_PAULO)).toBe(0);
  });

  it('matches known city distances', () => {
    expect(distanceInMeters(SAO_PAULO, RIO_DE_JANEIRO) / 1000).toBeCloseTo(361, -1);
    expect(distanceInMeters(LONDON, PARIS) / 1000).toBeCloseTo(344, -1);
  });

  it('is symmetric', () => {
    expect(distanceInMeters(LONDON, PARIS)).toBeCloseTo(distanceInMeters(PARIS, LONDON), 6);
  });
});

describe('bearingInDegrees', () => {
  const origin = { latitude: 0, longitude: 0 };

  it('points to the cardinal directions', () => {
    expect(bearingInDegrees(origin, { latitude: 1, longitude: 0 })).toBeCloseTo(0, 6);
    expect(bearingInDegrees(origin, { latitude: 0, longitude: 1 })).toBeCloseTo(90, 6);
    expect(bearingInDegrees(origin, { latitude: -1, longitude: 0 })).toBeCloseTo(180, 6);
    expect(bearingInDegrees(origin, { latitude: 0, longitude: -1 })).toBeCloseTo(270, 6);
  });

  it('points diagonally on short distances near the equator', () => {
    expect(bearingInDegrees(origin, { latitude: 0.001, longitude: 0.001 })).toBeCloseTo(45, 3);
    expect(bearingInDegrees(origin, { latitude: -0.001, longitude: -0.001 })).toBeCloseTo(225, 3);
  });

  it('points roughly east-northeast from São Paulo to Rio', () => {
    const bearing = bearingInDegrees(SAO_PAULO, RIO_DE_JANEIRO);
    expect(bearing).toBeGreaterThan(70);
    expect(bearing).toBeLessThan(90);
  });
});

describe('angle helpers', () => {
  it('normalizes into 0–360', () => {
    expect(normalizeDegrees(-90)).toBe(270);
    expect(normalizeDegrees(720)).toBe(0);
    expect(normalizeDegrees(45)).toBe(45);
  });

  it('takes the shortest way around the circle', () => {
    expect(shortestAngleDelta(350, 10)).toBe(20);
    expect(shortestAngleDelta(10, 350)).toBe(-20);
    expect(shortestAngleDelta(0, 180)).toBe(180);
  });

  it('smooths across the 0°/360° boundary', () => {
    expect(smoothAngle(null, 42, 0.2)).toBe(42);
    expect(smoothAngle(350, 10, 0.5)).toBeCloseTo(0, 6);
    expect(smoothAngle(10, 350, 0.5)).toBeCloseTo(0, 6);
  });
});

describe('formatting', () => {
  it('formats metric distances', () => {
    expect(formatDistance(126, 'metric')).toBe('126m');
    expect(formatDistance(2345, 'metric')).toBe('2.3km');
    expect(formatDistance(361_000, 'metric')).toBe('361km');
  });

  it('formats imperial distances', () => {
    expect(formatDistance(38.4, 'imperial')).toBe('126ft');
    expect(formatDistance(1609.344, 'imperial')).toBe('1.0mi');
  });

  it('formats degrees', () => {
    expect(formatDegrees(122.6)).toBe('123°');
    expect(formatDegrees(359.7)).toBe('0°');
  });
});
