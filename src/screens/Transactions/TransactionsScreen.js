import React, { useState } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, SafeAreaView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Chip } from '../../components/common/Chip';
import { TransactionRow } from '../../components/transactions/TransactionRow';
import { Button } from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function TransactionsScreen() {
  const colors = useColors();
  const {
    transactions,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    deleteTransaction,
  } = useTransactionStore();

  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Filter transactions
  const filtered = transactions.filter((t) => {
    // Type filter
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const text = `${t.note || ''} ${t.category_name || ''}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  // Group transactions by Date
  const groupedObj = filtered.reduce((groups, tx) => {
    const d = new Date(tx.date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let title = formatDate(tx.date);
    if (d.toDateString() === today.toDateString()) {
      title = 'BUGÜN';
    } else if (d.toDateString() === yesterday.toDateString()) {
      title = 'DÜN';
    } else {
      title = title.toUpperCase();
    }

    if (!groups[title]) groups[title] = [];
    groups[title].push(tx);
    return groups;
  }, {});

  const sections = Object.keys(groupedObj).map((title) => ({
    title,
    data: groupedObj[title],
  }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="İşlemler" />

      <View style={styles.headerControls}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="İşlem ara..."
          style={styles.searchBar}
        />

        <View style={styles.filterRow}>
          <View style={styles.chipsContainer}>
            <Chip
              label="Tümü"
              selected={filters.type === 'all'}
              onPress={() => setFilters({ type: 'all' })}
            />
            <Chip
              label="Gelir"
              selected={filters.type === 'income'}
              onPress={() => setFilters({ type: 'income' })}
            />
            <Chip
              label="Gider"
              selected={filters.type === 'expense'}
              onPress={() => setFilters({ type: 'expense' })}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setFilterModalVisible(true)}
            style={[styles.filterIconButton, { backgroundColor: colors.surfaceMuted }]}
          >
            <Ionicons name="options-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {title}
          </Text>
        )}
        renderItem={({ item }) => (
          <TransactionRow item={item} onDelete={(id) => deleteTransaction(id)} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Aramanızla eşleşen işlem bulunamadı.
            </Text>
          </View>
        }
      />

      {/* Advanced Filter Sheet/Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Filtrele
            </Text>

            <Text style={[styles.filterGroupLabel, { color: colors.textSecondary }]}>
              İŞLEM TÜRÜ
            </Text>
            <View style={styles.chipsContainer}>
              <Chip
                label="Tümü"
                selected={filters.type === 'all'}
                onPress={() => setFilters({ type: 'all' })}
              />
              <Chip
                label="Gelir"
                selected={filters.type === 'income'}
                onPress={() => setFilters({ type: 'income' })}
              />
              <Chip
                label="Gider"
                selected={filters.type === 'expense'}
                onPress={() => setFilters({ type: 'expense' })}
              />
            </View>

            <Button
              title="Filtreleri Uygula"
              onPress={() => setFilterModalVisible(false)}
              style={styles.modalApplyButton}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerControls: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBar: {
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterIconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CCCCCC',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
  },
  filterGroupLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  modalApplyButton: {
    marginTop: 28,
  },
});
