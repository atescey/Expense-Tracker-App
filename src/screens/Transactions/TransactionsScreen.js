import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Chip } from '../../components/common/Chip';
import { TransactionRow } from '../../components/transactions/TransactionRow';
import { Button } from '../../components/common/Button';
import { groupTransactionsByDate } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function TransactionsScreen() {
  const colors = useColors();
  const {
    transactions,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    resetFilters,
    deleteTransaction,
    categories,
    loadCategories,
    loadTransactions,
  } = useTransactionStore();

  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [tempMinAmount, setTempMinAmount] = useState(filters.amountMin ? String(filters.amountMin) : '');
  const [tempMaxAmount, setTempMaxAmount] = useState(filters.amountMax ? String(filters.amountMax) : '');
  const [selectedCatIds, setSelectedCatIds] = useState(filters.categoryIds || []);

  useEffect(() => {
    loadCategories();
    loadTransactions();
  }, []);

  const toggleCategorySelection = (catId) => {
    if (selectedCatIds.includes(catId)) {
      setSelectedCatIds(selectedCatIds.filter((id) => id !== catId));
    } else {
      setSelectedCatIds([...selectedCatIds, catId]);
    }
  };

  const applyAdvancedFilters = () => {
    const minVal = tempMinAmount ? parseFloat(tempMinAmount) : null;
    const maxVal = tempMaxAmount ? parseFloat(tempMaxAmount) : null;

    setFilters({
      categoryIds: selectedCatIds,
      amountMin: isNaN(minVal) ? null : minVal,
      amountMax: isNaN(maxVal) ? null : maxVal,
    });
    setFilterModalVisible(false);
  };

  const handleResetFilters = () => {
    setTempMinAmount('');
    setTempMaxAmount('');
    setSelectedCatIds([]);
    resetFilters();
    setFilterModalVisible(false);
  };

  // Filter transactions according to search, type, categories, amount range
  const filtered = transactions.filter((t) => {
    // Type filter
    if (filters.type !== 'all' && t.type !== filters.type) return false;

    // Category multi-select filter
    if (filters.categoryIds && filters.categoryIds.length > 0) {
      const catId = t.category_id || t.categoryId;
      if (!filters.categoryIds.includes(catId)) return false;
    }

    // Amount range filter
    const amt = t.amount || 0;
    if (filters.amountMin !== null && filters.amountMin !== undefined && amt < filters.amountMin) {
      return false;
    }
    if (filters.amountMax !== null && filters.amountMax !== undefined && amt > filters.amountMax) {
      return false;
    }

    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const text = `${t.note || ''} ${t.category_name || ''}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  // Group transactions by Date using groupTransactionsByDate
  const groupedObj = groupTransactionsByDate(filtered);

  const sections = Object.keys(groupedObj).map((title) => ({
    title,
    data: groupedObj[title],
  }));

  const activeFilterCount =
    (filters.type !== 'all' ? 1 : 0) +
    (filters.categoryIds?.length || 0) +
    (filters.amountMin !== null ? 1 : 0) +
    (filters.amountMax !== null ? 1 : 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="FinanceFlow" />

      <View style={styles.headerControls}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="İşlem ara..."
          style={styles.searchBar}
        />

        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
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
          </ScrollView>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setSelectedCatIds(filters.categoryIds || []);
              setTempMinAmount(filters.amountMin ? String(filters.amountMin) : '');
              setTempMaxAmount(filters.amountMax ? String(filters.amountMax) : '');
              setFilterModalVisible(true);
            }}
            style={[
              styles.filterIconButton,
              { backgroundColor: activeFilterCount > 0 ? colors.primary : colors.surfaceMuted },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={activeFilterCount > 0 ? colors.textOnPrimary : colors.primary}
            />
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
              İşlem bulunamadı
            </Text>
            <Text style={[styles.emptySubText, { color: colors.textMuted }]}>
              Filtrelerinizi değiştirmeyi veya yeni bir işlem eklemeyi deneyebilirsiniz.
            </Text>
          </View>
        }
      />

      {/* Advanced Filter Bottom Sheet Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Detaylı Filtrele
              </Text>
              <TouchableOpacity onPress={handleResetFilters}>
                <Text style={[styles.resetText, { color: colors.expense }]}>Temizle</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              {/* Transaction Type */}
              <Text style={[styles.filterGroupLabel, { color: colors.textSecondary }]}>
                İŞLEM TÜRÜ
              </Text>
              <View style={styles.modalChipsRow}>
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

              {/* Category Multi-Selection */}
              <Text style={[styles.filterGroupLabel, { color: colors.textSecondary, marginTop: 16 }]}>
                KATEGORİLER (ÇOKLU SEÇİM)
              </Text>
              <View style={styles.categoryGrid}>
                {categories.map((cat) => {
                  const isSelected = selectedCatIds.includes(cat.id);
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      activeOpacity={0.8}
                      onPress={() => toggleCategorySelection(cat.id)}
                      style={[
                        styles.categorySelectChip,
                        {
                          backgroundColor: isSelected ? colors.primaryMuted : colors.surfaceMuted,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={cat.icon || 'grid-outline'}
                        size={16}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.categorySelectText,
                          { color: isSelected ? colors.primary : colors.textPrimary },
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Amount Range */}
              <Text style={[styles.filterGroupLabel, { color: colors.textSecondary, marginTop: 16 }]}>
                TUTAR ARALIĞI
              </Text>
              <View style={styles.amountRangeRow}>
                <TextInput
                  style={[styles.rangeInput, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
                  placeholder="Min Tutar"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={tempMinAmount}
                  onChangeText={setTempMinAmount}
                />
                <Text style={{ color: colors.textMuted }}>-</Text>
                <TextInput
                  style={[styles.rangeInput, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
                  placeholder="Max Tutar"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={tempMaxAmount}
                  onChangeText={setTempMaxAmount}
                />
              </View>
            </ScrollView>

            <Button
              title="Filtreleri Uygula"
              onPress={applyAdvancedFilters}
              style={styles.modalApplyButton}
            />
          </TouchableOpacity>
        </TouchableOpacity>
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
    gap: 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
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
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  resetText: {
    fontSize: 14,
    fontWeight: '700',
  },
  filterGroupLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  modalChipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categorySelectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  categorySelectText: {
    fontSize: 13,
    fontWeight: '600',
  },
  amountRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rangeInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  modalApplyButton: {
    marginTop: 20,
  },
});

