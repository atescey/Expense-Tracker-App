import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useColors } from '../../theme/useColors';

export const Chip = ({ label, selected = false, onPress, icon, style, textStyle }) => {
  const colors = useColors();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surfaceMuted,
        },
        style,
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text
        style={[
          styles.label,
          {
            color: selected ? colors.textOnPrimary : colors.textSecondary,
            fontWeight: selected ? '700' : '600',
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  iconContainer: {
    marginRight: 6,
  },
  label: {
    fontSize: 14,
  },
});

export default Chip;
