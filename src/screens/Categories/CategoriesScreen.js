import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CategoryIconCircle } from '../../components/categories/CategoryIcon';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ProgressBar } from '../../components/common/ProgressBar';
import { formatCurrency } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

const PRESET_COLORS = ['#1FAE7C', '#00007B', '#FFB020', '#E5484D', '#8E7CFF', '#FF7CA3', '#4CC9F0', '#C77DFF'];
const PRESET_ICONS = ['cart-outline', 'cafe-outline', 'car-outline', 'home-outline', 'game-controller-outline', 'receipt-outline', 'medkit-outline', 'shirt-outline', 'cash-outline', 'laptop-outline', 'trending-up-outline', 'gift-outline'];

export default function CategoriesScreen({ navigation }) {
  const colors = useColors();
  const { categories, loadCategories, addCategory, deleteCategory, transactions, currentCurrency } = useTransactionStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense'); // 'expense' | 'income'
  const [icon, setIcon] = useState('cart-outline');
  const [color, setColor] = useState('#00007B');
  const [monthlyLimit, setMonthlyLimit] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  // Compute monthly spend per category
  const categorySpendMap = transactions.reduce((acc, t) => {
    if (t.type === 'expense' && t.category_id) {
      acc[t.category_id] = (acc[t.category_id] || 0) + (t.amount || 0);
    }
    return acc;
  }, {});

  const handleAddCategory = async () => {
    if (!name.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen kategori adı girin.');
      return;
    }

    const limitVal = parseFloat(monthlyLimit);
    const result = await addCategory({
      name: name.trim(),
      type,
      icon,
      color,
      monthlyLimit: isNaN(limitVal) ? 0 : limitVal,
    });

    if (result.success) {
      setName('');
      setMonthlyLimit('');
      setModalVisible(false);
    } else {
      Alert.alert('Hata', 'Kategori eklenemedi: ' + result.error);
    }
  };

  const handleDeleteCategory = (id, catName) => {
    Alert.alert(
      'Kategoriyi Sil',
      `"${catName}" kategorisini silmek istediğinize emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => deleteCategory(id) },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        variant="page"
        title="Kategoriler"
        onBackPress={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setModalVisible(true)}
            style={[styles.addIconButton, { backgroundColor: colors.primaryMuted }]}
          >
            <Ionicons name="add" size={24} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {categories.map((cat) => {
            const spent = categorySpendMap[cat.id] || 0;
            const limit = cat.monthly_limit || 0;
            const ratio = limit > 0 ? spent / limit : 0;

            return (
              <Card key={cat.id} style={styles.gridCard}>
                <TouchableOpacity
                  onLongPress={() => handleDeleteCategory(cat.id, cat.name)}
                  activeOpacity={0.9}
                >
                  <View style={styles.cardHeader}>
                    <CategoryIconCircle icon={cat.icon} color={cat.color || colors.primary} size={44} iconSize={20} />
                    <View style={[styles.typeBadge, { backgroundColor: cat.type === 'income' ? colors.incomeBg : colors.expenseBg }]}>
                      <Text style={[styles.typeBadgeText, { color: cat.type === 'income' ? colors.income : colors.expense }]}>
                        {cat.type === 'income' ? 'Gelir' : 'Gider'}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.catName, { color: colors.textPrimary }]} numberOfLines={1}>
                    {cat.name}
                  </Text>

                  {limit > 0 ? (
                    <View style={styles.limitContainer}>
                      <View style={styles.limitTextRow}>
                        <Text style={[styles.limitSub, { color: colors.textSecondary }]}>Bütçe Limit</Text>
                        <Text style={[styles.limitVal, { color: colors.textPrimary }]}>
                          {formatCurrency(spent, currentCurrency)} / {formatCurrency(limit, currentCurrency)}
                        </Text>
                      </View>
                      <ProgressBar progress={ratio} color={cat.color || colors.primary} height={5} />
                    </View>
                  ) : (
                    <Text style={[styles.spentSub, { color: colors.textSecondary }]}>
                      Harcama: {formatCurrency(spent, currentCurrency)}
                    </Text>
                  )}
                </TouchableOpacity>
              </Card>
            );
          })}

          {/* Plus Add Category Card */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setModalVisible(true)}
            style={[styles.gridCard, styles.plusCard, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}
          >
            <View style={[styles.plusCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="add" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.plusText, { color: colors.primary }]}>Yeni Kategori</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* New Category Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Yeni Kategori Ekle</Text>

            {/* Type Selector */}
            <View style={[styles.typeToggleContainer, { backgroundColor: colors.surfaceMuted }]}>
              <TouchableOpacity
                onPress={() => setType('expense')}
                style={[styles.typeTab, type === 'expense' && [styles.activeTab, { backgroundColor: colors.surface }]]}
              >
                <Text style={{ color: type === 'expense' ? colors.expense : colors.textSecondary, fontWeight: '700' }}>
                  Gider
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setType('income')}
                style={[styles.typeTab, type === 'income' && [styles.activeTab, { backgroundColor: colors.surface }]]}
              >
                <Text style={{ color: type === 'income' ? colors.income : colors.textSecondary, fontWeight: '700' }}>
                  Gelir
                </Text>
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Kategori Adı</Text>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
              placeholder="Örn: Ev Eşyaları"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />

            {/* Icon Picker */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>İkon Seçin</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow}>
              {PRESET_ICONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={[
                    styles.pickerCircle,
                    { backgroundColor: icon === ic ? colors.primary : colors.surfaceMuted },
                  ]}
                >
                  <Ionicons name={ic} size={20} color={icon === ic ? '#FFF' : colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Color Picker */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Renk Seçin</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow}>
              {PRESET_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: colors.primary },
                  ]}
                />
              ))}
            </ScrollView>

            {/* Monthly Limit (Optional) */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Aylık Bütçe Limiti (İsteğe Bağlı)</Text>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={monthlyLimit}
              onChangeText={setMonthlyLimit}
            />

            <Button
              title="Kategoriyi Kaydet"
              onPress={handleAddCategory}
              style={{ marginTop: 20 }}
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
  addIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCard: {
    width: '48%',
    padding: 14,
    borderRadius: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  spentSub: {
    fontSize: 12,
    fontWeight: '600',
  },
  limitContainer: {
    marginTop: 4,
  },
  limitTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  limitSub: {
    fontSize: 10,
    fontWeight: '600',
  },
  limitVal: {
    fontSize: 10,
    fontWeight: '700',
  },
  plusCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  plusCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  plusText: {
    fontSize: 14,
    fontWeight: '700',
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
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14,
  },
  typeToggleContainer: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    elevation: 2,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 10,
  },
  textInput: {
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
  },
  pickerRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  pickerCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
});
