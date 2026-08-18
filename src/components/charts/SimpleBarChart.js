import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useColors } from '../../theme/useColors';

export const SimpleBarChart = ({ data = [], height = 140, barColor }) => {
  const colors = useColors();
  const fill = barColor || colors.primary;

  const chartData = data.length > 0
    ? data
    : [
        { label: 'Pzt', value: 120 },
        { label: 'Sal', value: 340 },
        { label: 'Çar', value: 200 },
        { label: 'Per', value: 450 },
        { label: 'Cum', value: 290 },
        { label: 'Cmt', value: 600 },
        { label: 'Paz', value: 180 },
      ];

  const maxVal = Math.max(...chartData.map((d) => d.value || 0), 10);

  return (
    <View style={[styles.container, { height: height + 30 }]}>
      <View style={styles.chartRow}>
        {chartData.map((item, index) => {
          const barHeight = (item.value / maxVal) * (height - 24);
          return (
            <View key={index} style={styles.column}>
              <Svg width={16} height={height - 24}>
                <Rect
                  x={0}
                  y={height - 24 - barHeight}
                  width={16}
                  height={Math.max(barHeight, 4)}
                  rx={8}
                  fill={fill}
                />
              </Svg>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'center',
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  column: {
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
});

export default SimpleBarChart;
