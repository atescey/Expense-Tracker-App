import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useCurrencyStore = create((set) => ({
  displayCurrency: "TRY",     // Dashboard'da hangi para biriminde gösterilecek
  baseCurrency: "TRY",        // Tüm veritabanı tutarlarının saklandığı taban birim
  rates: {},                  // { "USD": 0.029, "EUR": 0.027, ... } - baseCurrency'e göre
  isLoadingRates: false,
  lastFetchedAt: null,

  initStore: async () => {
    try {
      const saved = await AsyncStorage.getItem("display_currency");
      if (saved) {
        set({ displayCurrency: saved });
      }
    } catch (e) {
      console.error("Currency store init error:", e);
    }
  },

  setDisplayCurrency: async (currency) => {
    set({ displayCurrency: currency });
    try {
      await AsyncStorage.setItem("display_currency", currency);
    } catch (e) {
      console.error("AsyncStorage setDisplayCurrency error:", e);
    }
  },

  setRates: (rates) => set({ rates, lastFetchedAt: Date.now() }),
  setLoadingRates: (isLoadingRates) => set({ isLoadingRates }),
}));

export default useCurrencyStore;
