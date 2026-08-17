import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';

const currencies = ['TRY', 'USD', 'EUR', 'GBP'];

export const CurrencyPicker = () => {
  const { currentCurrency, setCurrency, loadExchangeRates } = useTransactionStore();

  const handleSelect = async (currency) => {
    setCurrency(currency);
    await loadExchangeRates(); // Para birimi değiştiğinde kurları yeniden çek
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Para Birimi:</Text>
      <View style={styles.buttonGroup}>
        {currencies.map((curr) => (
          <TouchableOpacity
            key={curr}
            style={[
              styles.button,
              currentCurrency === curr && styles.activeButton,
            ]}
            onPress={() => handleSelect(curr)}
          >
            <Text
              style={[
                styles.buttonText,
                currentCurrency === curr && styles.activeButtonText,
              ]}
            >
              {curr}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginVertical: 10 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#333' },
  buttonGroup: { flexDirection: 'row', gap: 8 },
  button: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#f0f0f0' },
  activeButton: { backgroundColor: '#007AFF' },
  buttonText: { fontSize: 14, color: '#333' },
  activeButtonText: { color: '#fff', fontWeight: 'bold' },
});
