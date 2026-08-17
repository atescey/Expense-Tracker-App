import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';
import { CurrencyPicker } from '../../components/common/CurrencyPicker';

export const DashboardScreen = ({ navigation }) => {
  const { transactions, loadTransactions, loadExchangeRates, currentCurrency } = useTransactionStore();

  useEffect(() => {
    loadTransactions();
    loadExchangeRates();
  }, []);

  // Toplam gelir, gider ve bakiye hesaplama
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + (t.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + (t.amount || 0), 0);

  const balance = totalIncome - totalExpense;

  return (
    <View style={styles.container}>
      {/* Para Birimi Seçici */}
      <CurrencyPicker />

      {/* Özet Kartı */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Toplam Bakiye</Text>
        <Text style={[styles.balanceText, balance < 0 && styles.negativeText]}>
          {balance.toFixed(2)} {currentCurrency}
        </Text>

        <View style={styles.row}>
          <View>
            <Text style={styles.subLabel}>Gelir</Text>
            <Text style={styles.incomeText}>+{totalIncome.toFixed(2)} {currentCurrency}</Text>
          </View>
          <View>
            <Text style={styles.subLabel}>Gider</Text>
            <Text style={styles.expenseText}>-{totalExpense.toFixed(2)} {currentCurrency}</Text>
          </View>
        </View>
      </View>

      {/* Son İşlemler Başlığı */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Son İşlemler</Text>
        <TouchableOpacity onPress={() => navigation?.navigate?.('Transactions')}>
          <Text style={styles.seeAllText}>Tümünü Gör</Text>
        </TouchableOpacity>
      </View>

      {/* İşlem Listesi (Son 5 işlem) */}
      <FlatList
        data={transactions.slice(0, 5)}
        keyExtractor={(item) => (item.id ? item.id.toString() : Math.random().toString())}
        renderItem={({ item }) => (
          <View style={styles.transactionItem}>
            <View>
              <Text style={styles.transactionNote}>{item.note || 'Açıklama yok'}</Text>
              <Text style={styles.transactionDate}>
                {item.date ? new Date(item.date).toLocaleDateString() : ''}
              </Text>
            </View>
            <Text style={[styles.transactionAmount, item.type === 'income' ? styles.incomeText : styles.expenseText]}>
              {item.type === 'income' ? '+' : '-'}{(item.amount || 0).toFixed(2)} {item.currency || currentCurrency}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  card: { backgroundColor: '#007AFF', borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  cardTitle: { color: '#e0e0e0', fontSize: 14, fontWeight: '600' },
  balanceText: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginVertical: 10 },
  negativeText: { color: '#ff6b6b' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 10 },
  subLabel: { color: '#e0e0e0', fontSize: 12 },
  incomeText: { color: '#34C759', fontWeight: 'bold', fontSize: 16 },
  expenseText: { color: '#FF3B30', fontWeight: 'bold', fontSize: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  seeAllText: { color: '#007AFF', fontWeight: '600' },
  transactionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  transactionNote: { fontSize: 15, fontWeight: '600', color: '#333' },
  transactionDate: { fontSize: 12, color: '#888', marginTop: 2 },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
});

export default DashboardScreen;
