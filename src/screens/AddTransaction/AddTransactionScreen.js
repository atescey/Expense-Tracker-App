import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/useTransactionStore';
import { SelectableCategoryIcon } from '../../components/categories/CategoryIcon';
import { Button } from '../../components/common/Button';
import { SUPPORTED_CURRENCIES } from '../../constants/categories';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function AddTransactionScreen({ navigation }) {
  const colors = useColors();
  const {
    addTransaction,
    currentCurrency,
    categories,
    loadCategories,
    transactions,
  } = useTransactionStore();

  const [type, setType] = useState('expense'); // 'expense' | 'income'
  const [amount, setAmount] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter((c) => c.type === type);

  // Set initial default category if available
  useEffect(() => {
    if (filteredCategories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(filteredCategories[0].id);
    }
  }, [type, categories]);

  // Total balance computation for info pill
  const totalBalance = transactions.reduce((acc, t) => {
    return t.type === 'income' ? acc + (t.amount || 0) : acc - (t.amount || 0);
  }, 0);

  const currencySymbol = SUPPORTED_CURRENCIES.find((c) => c.code === currentCurrency)?.symbol || '₺';

  const handleSave = async () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Geçersiz Tutar', 'Lütfen 0\'dan büyük geçerli bir tutar girin.');
      return;
    }

    if (!selectedCategoryId) {
      Alert.alert('Kategori Seçilmedi', 'Lütfen bir kategori seçin.');
      return;
    }

    const newTx = {
      amount: numAmount,
      currency: currentCurrency,
      type,
      categoryId: selectedCategoryId,
      date: selectedDate.toISOString(),
      note: note.trim(),
    };

    const result = await addTransaction(newTx);
    if (result.success) {
      if (navigation?.goBack) {
        navigation.goBack();
      }
    } else {
      Alert.alert('Hata', 'İşlem kaydedilemedi: ' + result.error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Top Drag Handle and Header */}
        <View style={styles.topHeader}>
          <View style={styles.dragHandle} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close-circle" size={28} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Income / Expense Custom Toggle */}
          <View style={[styles.typeToggleContainer, { backgroundColor: colors.surfaceMuted }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setType('expense')}
              style={[
                styles.typeToggleTab,
                type === 'expense' && [
                  styles.activeTypeTab,
                  { backgroundColor: colors.surface, shadowColor: colors.textPrimary },
                ],
              ]}
            >
              <Text
                style={[
                  styles.typeTabText,
                  { color: type === 'expense' ? colors.expense : colors.textSecondary },
                ]}
              >
                Gider
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setType('income')}
              style={[
                styles.typeToggleTab,
                type === 'income' && [
                  styles.activeTypeTab,
                  { backgroundColor: colors.surface, shadowColor: colors.textPrimary },
                ],
              ]}
            >
              <Text
                style={[
                  styles.typeTabText,
                  { color: type === 'income' ? colors.income : colors.textSecondary },
                ]}
              >
                Gelir
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount Display / Entry Area */}
          <View style={styles.amountArea}>
            <Text style={[styles.amountLabel, { color: colors.textMuted }]}>TUTAR</Text>
            <View style={styles.amountInputRow}>
              <Text style={[styles.currencySymbol, { color: type === 'expense' ? colors.expense : colors.income }]}>
                {currencySymbol}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: colors.textPrimary }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
                autoFocus={true}
              />
            </View>

            {/* Sub-info Pill */}
            <View style={[styles.infoPill, { backgroundColor: colors.surfaceMuted }]}>
              <Ionicons name="wallet-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.infoPillText, { color: colors.textSecondary }]}>
                Ana Hesap Bakiyesi: {formatCurrency(totalBalance, currentCurrency)}
              </Text>
            </View>
          </View>

          {/* Category Picker Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Kategori</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {filteredCategories.map((cat) => (
                <SelectableCategoryIcon
                  key={cat.id}
                  name={cat.name}
                  icon={cat.icon}
                  color={cat.color || colors.primary}
                  isSelected={selectedCategoryId === cat.id}
                  onPress={() => setSelectedCategoryId(cat.id)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Date Selector */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Tarih</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.inputRow, { backgroundColor: colors.surfaceMuted }]}
            >
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
              <Text style={[styles.inputText, { color: colors.textPrimary }]}>
                {formatDate(selectedDate)}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Note Input */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Not</Text>
            <View style={[styles.inputRow, { backgroundColor: colors.surfaceMuted }]}>
              <Ionicons name="document-text-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.noteInput, { color: colors.textPrimary }]}
                placeholder="Not ekle (isteğe bağlı)"
                placeholderTextColor={colors.textMuted}
                value={note}
                onChangeText={setNote}
              />
            </View>
          </View>

          {/* Submit Button */}
          <Button
            title="İşlemi Kaydet"
            onPress={handleSave}
            size="large"
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  dragHandle: {
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D1D1E0',
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    top: 8,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  typeToggleContainer: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    marginVertical: 14,
  },
  typeToggleTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  activeTypeTab: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  typeTabText: {
    fontSize: 15,
    fontWeight: '700',
  },
  amountArea: {
    alignItems: 'center',
    marginVertical: 20,
  },
  amountLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencySymbol: {
    fontSize: 36,
    fontWeight: '800',
    marginRight: 6,
  },
  amountInput: {
    fontSize: 44,
    fontWeight: '800',
    minWidth: 120,
    textAlign: 'left',
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 14,
  },
  infoPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  categoryScroll: {
    paddingVertical: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  inputText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  noteInput: {
    flex: 1,
    fontSize: 15,
  },
  saveButton: {
    marginTop: 10,
  },
});
