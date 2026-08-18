import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useColors } from '../../theme/useColors';

export const SegmentedControl = ({ values = [], selectedIndex = 0, onChange, style }) => {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceMuted }, style]}>
      {values.map((item, index) => {
        const isSelected = selectedIndex === index;
        return (
          <TouchableOpacity
            key={index}
            activeOpacity={0.8}
            onPress={() => onChange && onChange(index)}
            style={[
              styles.segment,
              isSelected && [
                styles.selectedSegment,
                {
                  backgroundColor: colors.surface,
                  shadowColor: colors.textPrimary,
                },
              ],
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: isSelected ? colors.primary : colors.textSecondary,
                  fontWeight: isSelected ? '700' : '600',
                },
              ]}
            >
              {typeof item === 'string' ? item : item.label}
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
    borderRadius: 16,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  selectedSegment: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  label: {
    fontSize: 14,
  },
});

export default SegmentedControl;
