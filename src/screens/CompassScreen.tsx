import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CancelButton } from '../components/CancelButton';
import { Compass } from '../components/Compass';
import { StatCard } from '../components/StatCard';
import { useDeviceHeading } from '../hooks/useDeviceHeading';
import { useDevicePosition } from '../hooks/useDevicePosition';
import { bearingInDegrees, distanceInMeters, formatDegrees, formatDistance, type DistanceUnit } from '../lib/geo';
import type { Destination } from '../lib/geocoding';
import { colors } from '../theme';

/** Below this distance (or the GPS accuracy radius, if larger) the user is considered to have arrived. */
const ARRIVAL_RADIUS_METERS = 15;

type Props = {
  destination: Destination;
  onChangeAddress: () => void;
  onCancelRoute: () => void;
};

export function CompassScreen({ destination, onChangeAddress, onCancelRoute }: Props) {
  const { width } = useWindowDimensions();
  const [unit, setUnit] = useState<DistanceUnit>('metric');
  const { position, error: positionError } = useDevicePosition(true);
  const { heading, error: headingError } = useDeviceHeading(true);

  const distance = position ? distanceInMeters(position, destination) : null;
  const targetBearing = position ? bearingInDegrees(position, destination) : null;
  const headingDegrees = heading?.degrees ?? 0;
  const arrivalRadius = Math.max(ARRIVAL_RADIUS_METERS, position?.accuracy ?? 0);
  const arrived = distance !== null && distance <= arrivalRadius;
  const needsCalibration = heading !== null && heading.calibration <= 1;

  let status: string | null = null;
  if (positionError || headingError) status = positionError ?? headingError;
  else if (!position) status = 'Finding your location…';
  else if (!heading) status = 'Reading compass…';
  else if (arrived) status = "You've arrived";
  else if (needsCalibration) status = 'Move your phone in a figure 8 to calibrate';

  return (
    <View style={styles.container}>
      <Text style={styles.destination} numberOfLines={2}>
        {destination.label}
      </Text>

      <View style={styles.compassArea}>
        <Compass size={Math.min(width * 0.8, 360)} heading={headingDegrees} targetBearing={targetBearing} />
      </View>

      <View style={styles.distanceRow}>
        <View style={styles.distanceSide} />
        {distance === null ? (
          <View style={styles.distanceLoading} accessibilityLabel="Calculating distance">
            <ActivityIndicator size="large" color={colors.text} />
            <Text style={styles.distanceUnit}>{unit === 'metric' ? 'km' : 'mi'}</Text>
          </View>
        ) : (
          <Text style={styles.distance} accessibilityLiveRegion="polite">
            {formatDistance(distance, unit)}
          </Text>
        )}
        <View style={[styles.distanceSide, styles.cancelSide]}>
          <CancelButton onPress={onCancelRoute} />
        </View>
      </View>
      <Text style={[styles.status, arrived && styles.arrived]}>{status ?? ' '}</Text>

      <View style={styles.stats}>
        <StatCard label="BEARING" value={targetBearing === null ? null : formatDegrees(targetBearing)} />
        <StatCard label="HEADING" value={heading ? formatDegrees(headingDegrees) : null} />
        <StatCard
          label="UNIT"
          value={unit === 'metric' ? 'M' : 'FT'}
          highlight
          onPress={() => setUnit((current) => (current === 'metric' ? 'imperial' : 'metric'))}
        />
      </View>

      <Pressable onPress={onChangeAddress} style={styles.changeAddress} accessibilityRole="button" hitSlop={12}>
        <Text style={styles.changeAddressText}>← CHANGE ADDRESS</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  destination: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 12 },
  compassArea: { flex: 1, justifyContent: 'center' },
  distanceRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center' },
  distanceSide: { width: 44, alignItems: 'center' },
  // The text box includes space above the digits, so nudge the X down to line up with them.
  cancelSide: { paddingTop: 10 },
  distanceLoading: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 67 },
  distanceUnit: { color: colors.text, fontSize: 40, fontWeight: '800' },
  distance: { color: colors.text, fontSize: 56, fontWeight: '800', fontVariant: ['tabular-nums'] },
  status: { color: colors.textMuted, fontSize: 13, marginTop: 4, marginBottom: 20, textAlign: 'center' },
  arrived: { color: colors.highlight, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
  changeAddress: { marginTop: 20, paddingVertical: 8 },
  changeAddressText: { color: colors.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1.4 },
});
