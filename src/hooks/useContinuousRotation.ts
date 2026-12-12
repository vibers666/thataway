import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { shortestAngleDelta } from '../lib/geo';

/**
 * Animates toward `degrees` along the shortest path, so crossing 0°/360°
 * turns a few degrees instead of spinning all the way around.
 */
export function useContinuousRotation(degrees: number) {
  const unwrapped = useRef(degrees);
  const value = useRef(new Animated.Value(degrees)).current;

  useEffect(() => {
    unwrapped.current += shortestAngleDelta(unwrapped.current, degrees);
    const animation = Animated.timing(value, {
      toValue: unwrapped.current,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [degrees, value]);

  return value.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'], extrapolate: 'extend' });
}
