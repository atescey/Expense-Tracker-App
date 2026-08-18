import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../theme/useColors';

export const CategoryIconCircle = ({
  icon = 'card-outline',
  color = '#00007B',
  size = 44,
  iconSize = 22,
  style,
}) => {
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${color}1F`, // %14-16 opacity hex
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSize} color={color} />
    </View>
  );
};

export const SelectableCategoryIcon = ({
  name,
  icon = 'card-outline',
  color = '#00007B',
  isSelected = false,
  onPress,
}) => {
  const colors = useColors();

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.selectableContainer}>
      <View
        style={[
          styles.selectableCircle,
          {
            backgroundColor: isSelected ? colors.primary : `${color}1F`,
            borderColor: isSelected ? colors.primary : 'transparent',
          },
        ]}
      >
        <Ionicons name={icon} size={22} color={isSelected ? colors.textOnPrimary : color} />
      </View>
      <Text
        numberOfLines={1}
        style={[
          styles.selectableLabel,
          {
            color: isSelected ? colors.primary : colors.textSecondary,
            fontWeight: isSelected ? '700' : '500',
          },
        ]}
      >
        {name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectableContainer: {
    alignItems: 'center',
    width: 68,
    marginRight: 10,
  },
  selectableCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginBottom: 6,
  },
  selectableLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default CategoryIconCircle;
