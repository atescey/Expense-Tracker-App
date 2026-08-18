// src/services/currencyApi.js
import { getDatabase } from '../database/db';

const FRANKFURTER_BASE_URL = 'https://api.frankfurter.app/latest';
const EXCHANGE_RATE_API_URL = 'https://api.exchangerate-api.com/v4/latest/';

/**
 * Belirtilen iki para birimi arasındaki güncel döviz kurunu getirir.
 * Online ise Frankfurter API (veya fallback API) üzerinden çeker ve SQLite'a önbellekler.
 * Offline ise SQLite önbelleğinden okur.
 *
 * @param {string} baseCurrency - Örn: 'USD', 'TRY', 'EUR'
 * @param {string} targetCurrency - Örn: 'TRY', 'USD', 'EUR'
 * @returns {Promise<{success: boolean, rate: number|null, cached: boolean, error?: string}>}
 */
export const getExchangeRate = async (baseCurrency = 'TRY', targetCurrency = 'TRY') => {
  const from = baseCurrency.toUpperCase();
  const to = targetCurrency.toUpperCase();

  if (from === to) {
    return { success: true, rate: 1.0, cached: false };
  }

  const pairKey = `${from}_${to}`;

  // 1. Online API Çekimi Denemesi (Frankfurter)
  try {
    const response = await fetch(`${FRANKFURTER_BASE_URL}?from=${from}&to=${to}`);
    if (response.ok) {
      const data = await response.json();
      const rate = data.rates && data.rates[to];
      if (rate) {
        await saveRateToCache(pairKey, rate);
        return { success: true, rate, cached: false };
      }
    }
  } catch (err) {
    console.log(`[currencyApi] Frankfurter API ulaşılamadı (${err.message}), ikincil API deneniyor...`);
  }

  // 2. İkincil API Denemesi (ExchangeRate-API)
  try {
    const response = await fetch(`${EXCHANGE_RATE_API_URL}${from}`);
    if (response.ok) {
      const data = await response.json();
      const rate = data.rates && data.rates[to];
      if (rate) {
        await saveRateToCache(pairKey, rate);
        return { success: true, rate, cached: false };
      }
    }
  } catch (err) {
    console.log(`[currencyApi] İkincil API ulaşılamadı (${err.message}), SQLite cache aranıyor...`);
  }

  // 3. Offline Mod: SQLite Önbelleğinden Oku
  try {
    const cachedRate = await getRateFromCache(pairKey);
    if (cachedRate !== null) {
      console.log(`[currencyApi] Offline mod: ${pairKey} için SQLite cache kullanıldı: ${cachedRate}`);
      return { success: true, rate: cachedRate, cached: true };
    }
  } catch (err) {
    console.error('[currencyApi] SQLite cache okuma hatası:', err);
  }

  return {
    success: false,
    rate: null,
    cached: false,
    error: 'Döviz kuru alınamadı. İnternet bağlantınızı kontrol edin.',
  };
};

/**
 * SQLite veritabanına kuru önbellekler.
 */
async function saveRateToCache(pair, rate) {
  try {
    const db = await getDatabase();
    const now = Date.now();
    await db.runAsync(
      `INSERT OR REPLACE INTO currency_rates (pair, rate, updated_at) VALUES (?, ?, ?)`,
      [pair, rate, now]
    );

    // Ters çifti de önbelleğe ekleyelim (örn. USD_TRY -> 34 => TRY_USD -> 1/34)
    const parts = pair.split('_');
    if (parts.length === 2 && rate > 0) {
      const inversePair = `${parts[1]}_${parts[0]}`;
      await db.runAsync(
        `INSERT OR REPLACE INTO currency_rates (pair, rate, updated_at) VALUES (?, ?, ?)`,
        [inversePair, 1 / rate, now]
      );
    }
  } catch (e) {
    console.warn('[currencyApi] Önbellek yazma hatası:', e);
  }
}

/**
 * SQLite veritabanından önbelleklenen kuru okur.
 */
async function getRateFromCache(pair) {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync(
      `SELECT rate FROM currency_rates WHERE pair = ? ORDER BY updated_at DESC`,
      [pair]
    );
    return row ? row.rate : null;
  } catch (e) {
    return null;
  }
}

/**
 * Tüm kurları toplu çeken yardımcı fonksiyon (Geriye dönük uyumluluk için).
 */
export const fetchExchangeRates = async (baseCurrency = 'TRY') => {
  try {
    const response = await fetch(`${EXCHANGE_RATE_API_URL}${baseCurrency}`);
    if (response.ok) {
      const data = await response.json();
      return { success: true, rates: data.rates };
    }
  } catch (e) {
    // ignore
  }
  return { success: false, rates: null };
};

export default getExchangeRate;
