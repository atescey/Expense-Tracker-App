import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';
import { SUPPORTED_CURRENCIES } from '../../constants/categories';
import { useColors } from '../../theme/useColors';

export const CurrencyPicker = ({ style }) => {
  const { currentCurrency, setCurrency } = useTransactionStore();
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceMuted }, style]}>
      {SUPPORTED_CURRENCIES.map((curr) => {
        const isSelected = currentCurrency === curr.code;
        return (
          <TouchableOpacity
            key={curr.code}
            activeOpacity={0.8}
            onPress={() => setCurrency(curr.code)}
            style={[
              styles.button,
              isSelected && [
                styles.activeButton,
                { backgroundColor: colors.surface, shadowColor: colors.textPrimary },
              ],
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                { color: isSelected ? colors.primary : colors.textSecondary },
                isSelected && styles.activeButtonText,
              ]}
            >
              {curr.code} ({curr.symbol})
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 3,
    alignSelf: 'flex-start',
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  activeButton: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeButtonText: {
    fontWeight: '700',
  },
});

export default CurrencyPicker;
