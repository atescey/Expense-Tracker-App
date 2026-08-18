import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useColors } from '../../theme/useColors';

export const GaugeChart = ({
  size = 220,
  strokeWidth = 18,
  percentage = 70,
  centerLabel = 'Bu Ay',
  centerValue = '₺4,230',
  segments = [], // [{ percentage, color }]
}) => {
  const colors = useColors();

  const radius = (size - strokeWidth) / 2;
  const center = size / 2;

  // 270 deg arc from 135 deg to 405 deg (or -225 deg to 45 deg)
  const startAngle = 135;
  const totalAngle = 270;

  const polarToCartesian = (centerX, centerY, r, angleInDegrees) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x, y, r, startA, endA) => {
    const start = polarToCartesian(x, y, r, endA);
    const end = polarToCartesian(x, y, r, startA);
    const largeArcFlag = endA - startA <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  };

  const backgroundArcPath = describeArc(center, center, radius, startAngle, startAngle + totalAngle);

  // Calculate arc segments if provided
  let currentStart = startAngle;
  const activeSegments = segments.length > 0
    ? segments.map((seg) => {
        const angle = (seg.percentage / 100) * totalAngle;
        const path = describeArc(center, center, radius, currentStart, currentStart + angle);
        currentStart += angle;
        return { path, color: seg.color };
      })
    : [
        {
          path: describeArc(center, center, radius, startAngle, startAngle + (percentage / 100) * totalAngle),
          color: colors.primary,
        },
      ];

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background Track Arc */}
        <Path
          d={backgroundArcPath}
          stroke={colors.surfaceMuted}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />

        {/* Active Arc Segments */}
        {activeSegments.map((seg, idx) => (
          <Path
            key={idx}
            d={seg.path}
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </Svg>

      <View style={styles.centerContainer}>
        <Text style={[styles.centerLabel, { color: colors.textSecondary }]}>{centerLabel}</Text>
        <Text style={[styles.centerValue, { color: colors.textPrimary }]}>{centerValue}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  centerContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  centerValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
});

export default GaugeChart;
