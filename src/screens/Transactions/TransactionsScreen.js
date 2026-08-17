import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';

export const TransactionsScreen = () => {
  const { transactions } = useTransactionStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'income', 'expense'

  // Arama ve filtreleme mantığı
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch = (t.note || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <View style={styles.container}>
      {/* Arama Çubuğu */}
      <TextInput
        style={styles.searchInput}
        placeholder="Notlarda ara..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Filtre Butonları */}
      <View style={styles.filterContainer}>
        {['all', 'income', 'expense'].map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterButton, filterType === type && styles.activeFilter]}
            onPress={() => setFilterType(type)}
          >
            <Text style={[styles.filterText, filterType === type && styles.activeFilterText]}>
              {type === 'all' ? 'Tümü' : type === 'income' ? 'Gelirler' : 'Giderler'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Liste */}
      <FlatList
        data={filteredTransactions}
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
              {item.type === 'income' ? '+' : '-'}{(item.amount || 0).toFixed(2)} {item.currency || 'TRY'}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>İşlem bulunamadı.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  searchInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, backgroundColor: '#fff', fontSize: 16, marginBottom: 15 },
  filterContainer: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  filterButton: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, backgroundColor: '#e9ecef' },
  activeFilter: { backgroundColor: '#007AFF' },
  filterText: { fontSize: 14, fontWeight: '600', color: '#495057' },
  activeFilterText: { color: '#fff' },
  transactionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  transactionNote: { fontSize: 15, fontWeight: '600', color: '#333' },
  transactionDate: { fontSize: 12, color: '#888', marginTop: 2 },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
  incomeText: { color: '#34C759' },
  expenseText: { color: '#FF3B30' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
});

export default TransactionsScreen;
