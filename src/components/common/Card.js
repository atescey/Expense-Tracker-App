import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useColors } from '../../theme/useColors';

export const Card = ({ children, style, onPress, activeOpacity = 0.85 }) => {
  const colors = useColors();

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      shadowColor: colors.textPrimary,
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={activeOpacity} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
});

export default Card;
