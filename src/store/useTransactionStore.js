import { create } from 'zustand';
import { fetchExchangeRates } from '../services/currencyApi';
import { insertTransaction, fetchTransactionsFromDb } from '../services/transactionService';

export const useTransactionStore = create((set, get) => ({
  // State'ler
  currentCurrency: 'TRY',
  exchangeRates: {},
  isLoadingRates: false,
  transactions: [], // Veritabanından gelen işlemler listesi
  isLoadingTransactions: false,
  searchQuery: '',
  filters: {
    type: 'all', // "all" | "income" | "expense"
    categoryIds: [],
    dateFrom: null,
    dateTo: null,
    amountMin: null,
    amountMax: null,
  },

  // Döviz Aksiyonları
  setCurrency: (currency) => set({ currentCurrency: currency }),

  loadExchangeRates: async () => {
    set({ isLoadingRates: true });
    const result = await fetchExchangeRates(get().currentCurrency);
    if (result.success) {
      set({ exchangeRates: result.rates, isLoadingRates: false });
    } else {
      set({ isLoadingRates: false });
    }
  },

  // Veritabanı Aksiyonları
  loadTransactions: async () => {
    set({ isLoadingTransactions: true });
    const result = await fetchTransactionsFromDb();
    if (result.success) {
      set({ transactions: result.data, isLoadingTransactions: false });
    } else {
      set({ isLoadingTransactions: false });
    }
  },

  setTransactions: (transactions) => set({ transactions }),

  addTransaction: async (transactionData) => {
    const result = await insertTransaction(transactionData);
    if (result.success) {
      // Yeni işlem eklendikten sonra listedeki verileri tazeleyelim
      await get().loadTransactions();
      return { success: true };
    }
    return { success: false, error: result.error };
  },

  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),

  deleteTransaction: (id) =>
    set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) })),

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () =>
    set({
      filters: {
        type: 'all',
        categoryIds: [],
        dateFrom: null,
        dateTo: null,
        amountMin: null,
        amountMax: null,
      },
    }),

  // Türetilmiş (computed) değerler için selector fonksiyonları
  getFilteredTransactions: () => {
    const { transactions, searchQuery, filters } = get();
    return transactions.filter((t) => {
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.categoryIds.length && !filters.categoryIds.includes(t.categoryId || t.category_id)) return false;
      if (searchQuery && !`${t.note || ''} ${t.category_name || t.category || ''}`.toLowerCase().includes(searchQuery.toLowerCase()))
        return false;
      return true;
    });
  },
}));
