import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { SegmentedControl } from '../../components/common/SegmentedControl';
import { Card } from '../../components/common/Card';
import { GaugeChart } from '../../components/charts/GaugeChart';
import { DualBarChart } from '../../components/charts/DualBarChart';
import { ProgressBar } from '../../components/common/ProgressBar';
import { CategoryIconCircle } from '../../components/categories/CategoryIcon';
import { formatCurrency } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function StatisticsScreen({ navigation }) {
  const colors = useColors();
  const { transactions } = useTransactionStore();
  const [periodIndex, setPeriodIndex] = useState(1); // 0: Hafta, 1: Ay, 2: Yıl

  // Filter expenses and use base currency TRY amounts (amount_in_base_currency)
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');
  const totalExpenseTRY = expenseTransactions.reduce(
    (acc, t) => acc + (t.amount_in_base_currency ?? t.amount ?? 0),
    0
  );

  // Group by category using TRY base currency values
  const categoryMap = expenseTransactions.reduce((acc, t) => {
    const name = t.category_name || 'Diğer';
    const color = t.category_color || colors.primary;
    const icon = t.category_icon || 'cart-outline';
    const baseAmt = t.amount_in_base_currency ?? t.amount ?? 0;

    if (!acc[name]) {
      acc[name] = { name, color, icon, amountTRY: 0 };
    }
    acc[name].amountTRY += baseAmt;
    return acc;
  }, {});

  const categoryList = Object.values(categoryMap).sort((a, b) => b.amountTRY - a.amountTRY);

  // Gauge segments
  const gaugeSegments = categoryList.slice(0, 4).map((cat) => ({
    percentage: totalExpenseTRY > 0 ? (cat.amountTRY / totalExpenseTRY) * 100 : 0,
    color: cat.color,
  }));

  const periods = ['Hafta', 'Ay', 'Yıl'];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="İstatistikler" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Period Selector */}
        <SegmentedControl
          values={periods}
          selectedIndex={periodIndex}
          onChange={setPeriodIndex}
          style={styles.segmentedControl}
        />

        {/* Toplam Harcama & Gauge Chart Card */}
        <Card style={styles.chartCard}>
          <View style={styles.chartCardHeader}>
            <Text style={[styles.chartCardSub, { color: colors.textSecondary }]}>
              Toplam Harcama (TRY Bazlı)
            </Text>
            <Text style={[styles.chartCardTitle, { color: colors.textPrimary }]}>
              {formatCurrency(totalExpenseTRY, 'TRY')}
            </Text>
          </View>

          {/* 270° SVG Gauge Chart */}
          <View style={styles.gaugeContainer}>
            <GaugeChart
              size={210}
              strokeWidth={16}
              percentage={75}
              centerLabel={periods[periodIndex]}
              centerValue={formatCurrency(totalExpenseTRY, 'TRY')}
              segments={gaugeSegments}
            />
          </View>

          {/* Gauge Legend Rows */}
          <View style={styles.legendList}>
            {categoryList.slice(0, 3).map((cat, idx) => {
              const pct = totalExpenseTRY > 0 ? ((cat.amountTRY / totalExpenseTRY) * 100).toFixed(1) : 0;
              return (
                <View key={idx} style={styles.legendRow}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                    <Text style={[styles.legendName, { color: colors.textPrimary }]}>{cat.name}</Text>
                  </View>
                  <Text style={[styles.legendPct, { color: colors.textSecondary }]}>%{pct}</Text>
                  <Text style={[styles.legendAmt, { color: colors.textPrimary }]}>
                    {formatCurrency(cat.amountTRY, 'TRY')}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Kategoriler Harcama Dağılımı */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Kategoriler</Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Categories')}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>Tümünü gör</Text>
          </TouchableOpacity>
        </View>

        {categoryList.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Bu dönem için harcama verisi bulunamadı.
          </Text>
        ) : (
          categoryList.map((cat, idx) => {
            const ratio = totalExpenseTRY > 0 ? cat.amountTRY / totalExpenseTRY : 0;
            return (
              <Card key={idx} style={styles.categoryCard}>
                <View style={styles.categoryTopRow}>
                  <View style={styles.categoryLeft}>
                    <CategoryIconCircle icon={cat.icon} color={cat.color} size={38} iconSize={18} />
                    <Text style={[styles.categoryName, { color: colors.textPrimary }]}>{cat.name}</Text>
                  </View>
                  <Text style={[styles.categoryAmount, { color: colors.textPrimary }]}>
                    {formatCurrency(cat.amountTRY, 'TRY')}
                  </Text>
                </View>
                <ProgressBar progress={ratio} color={cat.color} height={6} style={styles.progressBar} />
              </Card>
            );
          })
        )}

        {/* Nakit Akışı Karşılaştırma Kartı */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Nakit Akışı</Text>
        </View>
        <Card style={styles.cashFlowCard}>
          <DualBarChart height={160} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  segmentedControl: {
    marginBottom: 20,
  },
  chartCard: {
    padding: 20,
    marginBottom: 24,
  },
  chartCardHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  chartCardSub: {
    fontSize: 13,
    fontWeight: '600',
  },
  chartCardTitle: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 4,
  },
  gaugeContainer: {
    marginVertical: 10,
  },
  legendList: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F8',
    paddingTop: 14,
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendName: {
    fontSize: 14,
    fontWeight: '600',
  },
  legendPct: {
    fontSize: 13,
    fontWeight: '600',
    width: 50,
    textAlign: 'center',
  },
  legendAmt: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 14,
  },
  categoryCard: {
    padding: 16,
    marginBottom: 10,
    borderRadius: 18,
  },
  categoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '700',
  },
  categoryAmount: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  progressBar: {
    marginTop: 4,
  },
  cashFlowCard: {
    padding: 16,
    marginBottom: 20,
  },
});
