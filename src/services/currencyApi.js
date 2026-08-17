// src/services/currencyApi.js

const BASE_URL = 'https://api.exchangerate-api.com/v4/latest/';

/**
 * Belirtilen baz para birimine göre güncel kurları çeker.
 * @param {string} baseCurrency - Örn: 'USD', 'TRY', 'EUR'
 */
export const fetchExchangeRates = async (baseCurrency = 'TRY') => {
  try {
    const response = await fetch(`${BASE_URL}${baseCurrency}`);

    if (!response.ok) {
      throw new Error('Döviz kurları alınamadı.');
    }

    const data = await response.json();
    return {
      success: true,
      base: data.base,
      rates: data.rates,
      date: data.date,
    };
  } catch (error) {
    console.error('Döviz API Hatası (Offline mod aktif olabilir):', error.message);
    return {
      success: false,
      error: error.message,
      rates: null,
    };
  }
};
