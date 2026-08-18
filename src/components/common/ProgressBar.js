import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useColors } from '../../theme/useColors';

export const ProgressBar = ({ progress = 0, color, height = 8, style }) => {
  const colors = useColors();
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const barColor = color || colors.primary;

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceMuted, height }, style]}>
      <View
        style={[
          styles.fill,
          {
            backgroundColor: barColor,
            width: `${clampedProgress * 100}%`,
            height,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 999,
  },
});

export default ProgressBar;
