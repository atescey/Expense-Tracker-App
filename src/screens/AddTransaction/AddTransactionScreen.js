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
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useCurrencyStore } from '../../store/useCurrencyStore';
import { getExchangeRate } from '../../services/currencyApi';
import { SelectableCategoryIcon } from '../../components/categories/CategoryIcon';
import { Button } from '../../components/common/Button';
import { SUPPORTED_CURRENCIES } from '../../constants/categories';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function AddTransactionScreen({ navigation }) {
  const colors = useColors();
  const {
    addTransaction,
    categories,
    loadCategories,
    transactions,
  } = useTransactionStore();

  const { displayCurrency } = useCurrencyStore();

  const [type, setType] = useState('expense'); // 'expense' | 'income'
  const [amount, setAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('TRY');
  const [currencyPickerVisible, setCurrencyPickerVisible] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    if (filteredCategories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(filteredCategories[0].id);
    }
  }, [type, categories]);

  // Balance computation in base currency TRY
  const totalBalanceTRY = transactions.reduce((acc, t) => {
    const val = t.amount_in_base_currency ?? t.amount ?? 0;
    return t.type === 'income' ? acc + val : acc - val;
  }, 0);

  const activeCurrencyItem = SUPPORTED_CURRENCIES.find((c) => c.code === selectedCurrency) || SUPPORTED_CURRENCIES[0];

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

    setIsSaving(true);

    let exchangeRate = 1.0;
    let amountInBaseCurrency = numAmount;

    if (selectedCurrency !== 'TRY') {
      // 1. Kur Çekimi (Online API or SQLite cache fallback)
      const res = await getExchangeRate(selectedCurrency, 'TRY');
      if (res.success && res.rate) {
        exchangeRate = res.rate;
        amountInBaseCurrency = numAmount * exchangeRate;
      } else {
        // Kur çekilemezse kaydı engelle
        setIsSaving(false);
        Alert.alert(
          'Döviz Kuru Alınamadı',
          `${selectedCurrency} için güncel veya önbelleklenen döviz kuru bulunamadı. Lütfen internet bağlantınızı kontrol edin veya TRY cinsinden kayıt yapın.`
        );
        return;
      }
    }

    const newTx = {
      amount: numAmount,
      currency: selectedCurrency,
      amountInBaseCurrency,
      exchangeRate,
      type,
      categoryId: selectedCategoryId,
      date: selectedDate.toISOString(),
      note: note.trim(),
    };

    const result = await addTransaction(newTx);
    setIsSaving(false);

    if (result.success) {
      if (navigation?.goBack) {
        navigation.goBack();
      }
    } else {
      Alert.alert('Hata', 'İşlem kaydedilemedi: ' + result.error);
    }
  };

  const [datePickerVisible, setDatePickerVisible] = useState(false);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.dragHandle} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close-circle" size={28} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Income / Expense Toggle */}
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

          {/* Amount Input with Currency Chip Selector */}
          <View style={styles.amountArea}>
            <Text style={[styles.amountLabel, { color: colors.textMuted }]}>TUTAR</Text>

            <View style={styles.amountInputRow}>
              {/* Currency Chip Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setCurrencyPickerVisible(true)}
                style={[styles.currencyChip, { backgroundColor: colors.primaryMuted }]}
              >
                <Text style={[styles.currencyChipSymbol, { color: colors.primary }]}>
                  {activeCurrencyItem.symbol}
                </Text>
                <Text style={[styles.currencyChipCode, { color: colors.primary }]}>
                  {activeCurrencyItem.code}
                </Text>
                <Ionicons name="chevron-down" size={14} color={colors.primary} />
              </TouchableOpacity>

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
                Ana Hesap Bakiyesi: {formatCurrency(totalBalanceTRY, 'TRY')}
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
              onPress={() => setDatePickerVisible(true)}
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
            loading={isSaving}
            size="large"
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Currency Selection Modal / Action Sheet */}
      <Modal
        visible={currencyPickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCurrencyPickerVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setCurrencyPickerVisible(false)}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Para Birimi Seçin
            </Text>

            {SUPPORTED_CURRENCIES.map((item) => {
              const isSelected = selectedCurrency === item.code;
              return (
                <TouchableOpacity
                  key={item.code}
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelectedCurrency(item.code);
                    setCurrencyPickerVisible(false);
                  }}
                  style={[
                    styles.currencyRow,
                    isSelected && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <View style={[styles.currencySymbolBadge, { backgroundColor: colors.primaryMuted }]}>
                    <Text style={[styles.currencyBadgeText, { color: colors.primary }]}>
                      {item.symbol}
                    </Text>
                  </View>

                  <View style={styles.currencyRowText}>
                    <Text style={[styles.currencyCodeText, { color: colors.textPrimary }]}>
                      {item.code}
                    </Text>
                    <Text style={[styles.currencyNameText, { color: colors.textSecondary }]}>
                      {item.name}
                    </Text>
                  </View>

                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Date Picker Modal */}
      <Modal
        visible={datePickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDatePickerVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setDatePickerVisible(false)}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Tarih Seçin
            </Text>

            {[
              { label: 'Bugün', daysOffset: 0 },
              { label: 'Dün', daysOffset: 1 },
              { label: '2 Gün Önce', daysOffset: 2 },
              { label: '3 Gün Önce', daysOffset: 3 },
              { label: '1 Hafta Önce', daysOffset: 7 },
            ].map((option) => {
              const targetDate = new Date();
              targetDate.setDate(targetDate.getDate() - option.daysOffset);
              const isSelected = selectedDate.toDateString() === targetDate.toDateString();

              return (
                <TouchableOpacity
                  key={option.label}
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelectedDate(targetDate);
                    setDatePickerVisible(false);
                  }}
                  style={[
                    styles.currencyRow,
                    isSelected && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <View style={[styles.currencySymbolBadge, { backgroundColor: colors.primaryMuted }]}>
                    <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.currencyRowText}>
                    <Text style={[styles.currencyCodeText, { color: colors.textPrimary }]}>
                      {option.label}
                    </Text>
                    <Text style={[styles.currencyNameText, { color: colors.textSecondary }]}>
                      {formatDate(targetDate)}
                    </Text>
                  </View>
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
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
    marginVertical: 16,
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
    gap: 10,
  },
  currencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  currencyChipSymbol: {
    fontSize: 18,
    fontWeight: '800',
  },
  currencyChipCode: {
    fontSize: 14,
    fontWeight: '700',
  },
  amountInput: {
    fontSize: 42,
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  currencySymbolBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  currencyBadgeText: {
    fontSize: 18,
    fontWeight: '800',
  },
  currencyRowText: {
    flex: 1,
  },
  currencyCodeText: {
    fontSize: 16,
    fontWeight: '700',
  },
  currencyNameText: {
    fontSize: 13,
    marginTop: 2,
  },
});

