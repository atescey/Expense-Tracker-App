import React, { useState, useEffect } from 'react';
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

const PERIODS = ['Hafta', 'Ay', 'Yıl'];

export default function StatisticsScreen({ navigation }) {
  const colors = useColors();
  const { transactions, loadTransactions } = useTransactionStore();
  const [periodIndex, setPeriodIndex] = useState(1); // 0: Hafta, 1: Ay, 2: Yıl

  useEffect(() => {
    loadTransactions();
  }, []);

  // Compute date range based on periodIndex
  const now = new Date();
  const filteredTransactions = transactions.filter((t) => {
    const txDate = new Date(t.date);
    if (periodIndex === 0) {
      // Last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      return txDate >= sevenDaysAgo;
    } else if (periodIndex === 1) {
      // Current Month
      return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
    } else {
      // Current Year
      return txDate.getFullYear() === now.getFullYear();
    }
  });

  // Filter expenses and use base currency TRY amounts
  const expenseTransactions = filteredTransactions.filter((t) => t.type === 'expense');
  const totalExpenseTRY = expenseTransactions.reduce(
    (acc, t) => acc + (t.amount_in_base_currency ?? t.amount ?? 0),
    0
  );

  // Group expenses by category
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

  // Calculate Cash Flow (Income vs Expense) data for DualBarChart based on period
  let dualBarData = [];
  if (periodIndex === 0) {
    // Hafta: 7 days of week
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    dualBarData = days.map((label, idx) => {
      // Map Monday (1) to Sunday (0)
      const dayTxs = filteredTransactions.filter((t) => {
        const d = new Date(t.date).getDay();
        const adjustedDay = d === 0 ? 6 : d - 1;
        return adjustedDay === idx;
      });
      const income = dayTxs
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      const expense = dayTxs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      return { label, income, expense };
    });
  } else if (periodIndex === 1) {
    // Ay: 4 weeks
    const weeks = ['1.Hafta', '2.Hafta', '3.Hafta', '4.Hafta'];
    dualBarData = weeks.map((label, idx) => {
      const weekTxs = filteredTransactions.filter((t) => {
        const dateNum = new Date(t.date).getDate();
        const wIdx = Math.min(Math.floor((dateNum - 1) / 7), 3);
        return wIdx === idx;
      });
      const income = weekTxs
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      const expense = weekTxs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      return { label, income, expense };
    });
  } else {
    // Yıl: 4 quarters or last 6 months
    const months = ['Oca', 'Nis', 'Tem', 'Ekm'];
    dualBarData = months.map((label, idx) => {
      const quarterMonths = [idx * 3, idx * 3 + 1, idx * 3 + 2];
      const qTxs = filteredTransactions.filter((t) => {
        const m = new Date(t.date).getMonth();
        return quarterMonths.includes(m);
      });
      const income = qTxs
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      const expense = qTxs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + (t.amount_in_base_currency ?? t.amount ?? 0), 0);
      return { label, income, expense };
    });
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="İstatistikler" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Period Selector */}
        <SegmentedControl
          values={PERIODS}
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
              percentage={totalExpenseTRY > 0 ? 75 : 0}
              centerLabel={PERIODS[periodIndex]}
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
          <DualBarChart data={dualBarData} height={160} />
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

