import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useCurrencyStore } from '../../store/useCurrencyStore';
import { getExchangeRate } from '../../services/currencyApi';
import { getSetting } from '../../database/db';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CurrencyPicker } from '../../components/common/CurrencyPicker';
import { TransactionRow } from '../../components/transactions/TransactionRow';
import { formatCurrency } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export default function DashboardScreen({ navigation }) {
  const colors = useColors();
  const isFocused = useIsFocused();
  const {
    transactions,
    loadTransactions,
    loadCategories,
    isLoadingTransactions,
    deleteTransaction,
  } = useTransactionStore();

  const {
    displayCurrency,
    setDisplayCurrency,
    rates,
    setRates,
    isLoadingRates,
    setLoadingRates,
    initStore,
  } = useCurrencyStore();

  const [rateWarning, setRateWarning] = useState(null);
  const [profileName, setProfileName] = useState('Kullanıcı');
  const [profileAvatarUri, setProfileAvatarUri] = useState(null);

  useEffect(() => {
    initStore();
    loadTransactions();
    loadCategories();
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadProfileData();
      loadTransactions();
    }
  }, [isFocused]);

  const loadProfileData = async () => {
    try {
      const savedName = await getSetting('profile_name');
      const savedAvatar = await getSetting('profile_avatar_uri');
      if (savedName) setProfileName(savedName);
      if (savedAvatar) setProfileAvatarUri(savedAvatar);
    } catch (e) {
      console.warn('Dashboard profile load error:', e);
    }
  };

  // Fetch exchange rate whenever displayCurrency changes
  useEffect(() => {
    let isMounted = true;
    async function updateRate() {
      if (displayCurrency === 'TRY') {
        setRateWarning(null);
        setRates({ ...rates, TRY: 1.0 });
        return;
      }

      setLoadingRates(true);
      setRateWarning(null);

      const res = await getExchangeRate('TRY', displayCurrency);
      if (!isMounted) return;

      setLoadingRates(false);

      if (res.success && res.rate) {
        setRates({ ...rates, [displayCurrency]: res.rate });
        setRateWarning(null);
      } else {
        // Kur çekilemezse (offline ve cache yoksa) TRY'ye geri dön ve uyar
        setRateWarning('Kur alınamadı, TRY gösteriliyor.');
        setDisplayCurrency('TRY');
      }
    }

    updateRate();
    return () => {
      isMounted = false;
    };
  }, [displayCurrency]);

  // Current rate for displayCurrency
  const activeRate = displayCurrency === 'TRY' ? 1.0 : (rates[displayCurrency] || 1.0);

  // Calculate totals in Base Currency (TRY) using amount_in_base_currency
  const totalIncomeTRY = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + (t.amount_in_base_currency ?? t.amount ?? 0), 0);

  const totalExpenseTRY = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + (t.amount_in_base_currency ?? t.amount ?? 0), 0);

  const balanceTRY = totalIncomeTRY - totalExpenseTRY;

  // Convert to display currency
  const convertedBalance = balanceTRY * activeRate;
  const convertedIncome = totalIncomeTRY * activeRate;
  const convertedExpense = totalExpenseTRY * activeRate;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        variant="greeting"
        userName={profileName}
        userAvatarUri={profileAvatarUri}
        subtitle="Hoş geldiniz,"
        rightAction={<CurrencyPicker />}
      />


      {rateWarning ? (
        <View style={[styles.warningBanner, { backgroundColor: colors.expenseBg }]}>
          <Ionicons name="warning-outline" size={16} color={colors.expense} />
          <Text style={[styles.warningText, { color: colors.expense }]}>{rateWarning}</Text>
        </View>
      ) : null}

      <FlatList
        data={transactions.slice(0, 6)}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingTransactions}
            onRefresh={loadTransactions}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <>
            {/* Toplam Bakiye Kartı — Lacivert Fintech Kartı */}
            <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
              <View style={styles.cardTopRow}>
                <View>
                  <Text style={styles.cardSubTitle}>
                    Toplam Bakiye ({displayCurrency})
                  </Text>
                  <Text style={styles.balanceAmount}>
                    {formatCurrency(convertedBalance, displayCurrency)}
                  </Text>
                </View>
                <View style={styles.cardChipBadge}>
                  <Ionicons name="card" size={24} color="rgba(255,255,255,0.7)" />
                </View>
              </View>

              <View style={styles.cardBreakdownRow}>
                <View style={styles.breakdownItem}>
                  <View style={styles.breakdownHeader}>
                    <View style={[styles.arrowBadge, { backgroundColor: 'rgba(31, 174, 124, 0.2)' }]}>
                      <Ionicons name="arrow-down-outline" size={14} color="#1FAE7C" />
                    </View>
                    <Text style={styles.breakdownLabel}>Gelir</Text>
                  </View>
                  <Text style={[styles.breakdownValue, { color: '#1FAE7C' }]}>
                    +{formatCurrency(convertedIncome, displayCurrency)}
                  </Text>
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.breakdownItem}>
                  <View style={styles.breakdownHeader}>
                    <View style={[styles.arrowBadge, { backgroundColor: 'rgba(229, 72, 77, 0.2)' }]}>
                      <Ionicons name="arrow-up-outline" size={14} color="#E5484D" />
                    </View>
                    <Text style={styles.breakdownLabel}>Gider</Text>
                  </View>
                  <Text style={[styles.breakdownValue, { color: '#E5484D' }]}>
                    -{formatCurrency(convertedExpense, displayCurrency)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Son İşlemler Başlığı */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Son İşlemler</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>Tümünü Gör</Text>
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <TransactionRow
            item={item}
            onDelete={(id) => deleteTransaction(id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Henüz kaydedilmiş işlem yok.
            </Text>
            <Text style={[styles.emptySubText, { color: colors.textMuted }]}>
              Aşağıdaki "+" butonuna basarak ilk işleminizi ekleyebilirsiniz.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  balanceCard: {
    borderRadius: 24,
    padding: 22,
    marginTop: 10,
    marginBottom: 24,
    shadowColor: '#00007B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cardSubTitle: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  cardChipBadge: {
    padding: 6,
  },
  cardBreakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  breakdownItem: {
    flex: 1,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  arrowBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  breakdownValue: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  cardDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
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
    paddingHorizontal: 30,
  },
});
