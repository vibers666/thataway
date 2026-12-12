import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { useContinuousRotation } from '../hooks/useContinuousRotation';
import { colors } from '../theme';

type Props = {
  size: number;
  /** Device heading in degrees from north. */
  heading: number;
  /** Direction to the destination in degrees from north, or null while unknown. */
  targetBearing: number | null;
};

const VIEWBOX = 200;
const CENTER = VIEWBOX / 2;
const CARDINALS = [
  { label: 'N', angle: 0 },
  { label: 'E', angle: 90 },
  { label: 'S', angle: 180 },
  { label: 'W', angle: 270 },
];

const Dial = memo(function Dial() {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      <Circle cx={CENTER} cy={CENTER} r={97} fill={colors.surface} stroke={colors.surfaceBorder} strokeWidth={2} />
      {ticks.map((angle) => {
        const major = angle % 30 === 0;
        return (
          <Line
            key={angle}
            x1={CENTER}
            y1={8}
            x2={CENTER}
            y2={major ? 20 : 14}
            stroke={major ? colors.tickMajor : colors.tickMinor}
            strokeWidth={major ? 2 : 1}
            transform={`rotate(${angle} ${CENTER} ${CENTER})`}
          />
        );
      })}
      {CARDINALS.map(({ label, angle }) => (
        <G key={label} transform={`rotate(${angle} ${CENTER} ${CENTER})`}>
          <SvgText
            x={CENTER}
            y={38}
            fill={label === 'N' ? colors.accent : colors.textMuted}
            fontSize={13}
            fontWeight="700"
            textAnchor="middle"
          >
            {label}
          </SvgText>
        </G>
      ))}
    </Svg>
  );
});

const Needle = memo(function Needle() {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      <Polygon points={`${CENTER},30 ${CENTER - 7},${CENTER} ${CENTER + 7},${CENTER}`} fill={colors.accent} />
      <Polygon points={`${CENTER},170 ${CENTER - 7},${CENTER} ${CENTER + 7},${CENTER}`} fill={colors.tickMajor} />
      <Circle cx={CENTER} cy={CENTER} r={5} fill={colors.background} stroke={colors.tickMajor} strokeWidth={2} />
    </Svg>
  );
});

export function Compass({ size, heading, targetBearing }: Props) {
  const dialRotation = useContinuousRotation(-heading);
  const needleRotation = useContinuousRotation((targetBearing ?? 0) - heading);

  return (
    <View style={{ width: size, height: size }} accessibilityRole="image" accessibilityLabel="Compass pointing to destination">
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: dialRotation }] }]}>
        <Dial />
      </Animated.View>
      {targetBearing !== null && (
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: needleRotation }] }]}>
          <Needle />
        </Animated.View>
      )}
      <View style={styles.lubberLine} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  lubberLine: {
    position: 'absolute',
    top: -6,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.text,
  },
});
