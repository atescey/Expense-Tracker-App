import { create } from 'zustand';
import { fetchExchangeRates } from '../services/currencyApi';
import {
  insertTransaction,
  fetchTransactionsFromDb,
  deleteTransactionFromDb,
  fetchCategoriesFromDb,
  insertCategoryInDb,
  deleteCategoryFromDb,
} from '../services/transactionService';

export const useTransactionStore = create((set, get) => ({
  // State
  currentCurrency: 'TRY',
  exchangeRates: { TRY: 1 },
  isLoadingRates: false,

  transactions: [],
  isLoadingTransactions: false,

  categories: [],
  isLoadingCategories: false,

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
  setCurrency: (currency) => {
    set({ currentCurrency: currency });
    get().loadExchangeRates();
  },

  loadExchangeRates: async () => {
    set({ isLoadingRates: true });
    const result = await fetchExchangeRates(get().currentCurrency);
    if (result.success && result.rates) {
      set({ exchangeRates: result.rates, isLoadingRates: false });
    } else {
      set({ isLoadingRates: false });
    }
  },

  // Kategori Aksiyonları
  loadCategories: async () => {
    set({ isLoadingCategories: true });
    const result = await fetchCategoriesFromDb();
    if (result.success) {
      set({ categories: result.data, isLoadingCategories: false });
    } else {
      set({ isLoadingCategories: false });
    }
  },

  addCategory: async (categoryData) => {
    const result = await insertCategoryInDb(categoryData);
    if (result.success) {
      await get().loadCategories();
      return { success: true };
    }
    return { success: false, error: result.error };
  },

  deleteCategory: async (id) => {
    const result = await deleteCategoryFromDb(id);
    if (result.success) {
      await get().loadCategories();
      return { success: true };
    }
    return { success: false, error: result.error };
  },

  // Veritabanı / İşlem Aksiyonları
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
      await get().loadTransactions();
      return { success: true };
    }
    return { success: false, error: result.error };
  },

  deleteTransaction: async (id) => {
    const result = await deleteTransactionFromDb(id);
    if (result.success) {
      await get().loadTransactions();
      return { success: true };
    }
    return { success: false, error: result.error };
  },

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

  // Selector
  getFilteredTransactions: () => {
    const { transactions, searchQuery, filters } = get();
    return transactions.filter((t) => {
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.categoryIds && filters.categoryIds.length > 0) {
        const catId = t.category_id || t.categoryId;
        if (!filters.categoryIds.includes(catId)) return false;
      }
      if (searchQuery) {
        const textToSearch = `${t.note || ''} ${t.category_name || ''}`.toLowerCase();
        if (!textToSearch.includes(searchQuery.toLowerCase())) return false;
      }
      return true;
    });
  },
}));
