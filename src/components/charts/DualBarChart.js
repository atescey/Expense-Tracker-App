import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useColors } from '../../theme/useColors';

export const DualBarChart = ({ data = [], height = 180 }) => {
  const colors = useColors();

  const chartData = data.length > 0
    ? data
    : [
        { label: 'Pzt', income: 450, expense: 200 },
        { label: 'Sal', income: 300, expense: 480 },
        { label: 'Çar', income: 600, expense: 150 },
        { label: 'Per', income: 200, expense: 350 },
        { label: 'Cum', income: 800, expense: 600 },
        { label: 'Cmt', income: 150, expense: 250 },
        { label: 'Paz', income: 0, expense: 120 },
      ];

  const maxVal = Math.max(
    ...chartData.map((d) => Math.max(d.income || 0, d.expense || 0)),
    100
  );

  const barWidth = 10;
  const barGap = 4;
  const groupWidth = barWidth * 2 + barGap;

  return (
    <View style={[styles.container, { height: height + 40 }]}>
      <View style={styles.chartRow}>
        {chartData.map((item, index) => {
          const incomeHeight = (item.income / maxVal) * (height - 30);
          const expenseHeight = (item.expense / maxVal) * (height - 30);

          return (
            <View key={index} style={styles.groupContainer}>
              <View style={[styles.barStack, { height: height - 30 }]}>
                <Svg width={groupWidth} height={height - 30}>
                  {/* Income Bar */}
                  <Rect
                    x={0}
                    y={height - 30 - incomeHeight}
                    width={barWidth}
                    height={Math.max(incomeHeight, 2)}
                    rx={5}
                    fill={colors.income}
                  />
                  {/* Expense Bar */}
                  <Rect
                    x={barWidth + barGap}
                    y={height - 30 - expenseHeight}
                    width={barWidth}
                    height={Math.max(expenseHeight, 2)}
                    rx={5}
                    fill={colors.expense}
                  />
                </Svg>
              </View>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{item.label}</Text>
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Gelir</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Gider</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    flex: 1,
  },
  groupContainer: {
    alignItems: 'center',
  },
  barStack: {
    justifyContent: 'flex-end',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default DualBarChart;
