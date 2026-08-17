import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';

const screenWidth = Dimensions.get('window').width;

export const StatisticsScreen = () => {
  const { transactions, currentCurrency } = useTransactionStore();
  const [selectedTab, setSelectedTab] = useState('expense'); // 'expense' veya 'income'

  // Seçilen türe göre toplam tutar
  const filteredTransactions = transactions.filter((t) => t.type === selectedTab);
  const totalAmount = filteredTransactions.reduce((acc, t) => acc + (t.amount || 0), 0);

  // Kategorilere göre harcama/gelir gruplama mantığı
  const categorySummary = filteredTransactions.reduce((acc, t) => {
    const categoryName = t.category_name || t.category || 'Diğer';
    acc[categoryName] = (acc[categoryName] || 0) + (t.amount || 0);
    return acc;
  }, {});

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>İstatistikler ve Analiz</Text>

      {/* Sekme Değiştirici (Gelir / Gider) */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'expense' && styles.activeExpenseTab]}
          onPress={() => setSelectedTab('expense')}
        >
          <Text style={[styles.tabText, selectedTab === 'expense' && styles.activeTabText]}>Giderler</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'income' && styles.activeIncomeTab]}
          onPress={() => setSelectedTab('income')}
        >
          <Text style={[styles.tabText, selectedTab === 'income' && styles.activeTabText]}>Gelirler</Text>
        </TouchableOpacity>
      </View>

      {/* Genel Özet Kartı */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Toplam {selectedTab === 'expense' ? 'Gider' : 'Gelir'}</Text>
        <Text style={styles.summaryAmount}>
          {totalAmount.toFixed(2)} {currentCurrency}
        </Text>
      </View>

      {/* Kategorilere Göre Dağılım Listesi */}
      <Text style={styles.sectionTitle}>Kategori Bazlı Dağılım</Text>
      {Object.keys(categorySummary).length === 0 ? (
        <Text style={styles.emptyText}>Bu kategoride henüz işlem yok.</Text>
      ) : (
        Object.entries(categorySummary).map(([category, amount]) => {
          const percentage = totalAmount > 0 ? ((amount / totalAmount) * 100).toFixed(1) : 0;
          return (
            <View key={category} style={styles.categoryRow}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{category}</Text>
                <Text style={styles.categoryPercentage}>%{percentage}</Text>
              </View>
              <Text style={styles.categoryAmount}>
                {amount.toFixed(2)} {currentCurrency}
              </Text>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f8f9fa', flexGrow: 1 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  tabContainer: { flexDirection: 'row', marginBottom: 20, borderRadius: 8, backgroundColor: '#e9ecef', overflow: 'hidden' },
  tabButton: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeExpenseTab: { backgroundColor: '#FF3B30' },
  activeIncomeTab: { backgroundColor: '#34C759' },
  tabText: { fontSize: 16, fontWeight: '600', color: '#666' },
  activeTabText: { color: '#fff' },
  summaryCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 25, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  summaryLabel: { fontSize: 14, color: '#666', fontWeight: '600' },
  summaryAmount: { fontSize: 26, fontWeight: 'bold', color: '#333', marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 },
  categoryInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  categoryName: { fontSize: 16, fontWeight: '600', color: '#333' },
  categoryPercentage: { fontSize: 14, color: '#888' },
  categoryAmount: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 20, fontSize: 15 },
});

export default StatisticsScreen;
