import React, { useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Alert } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { CategoryIconCircle } from '../categories/CategoryIcon';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useColors } from '../../theme/useColors';

export const TransactionRow = ({ item, onDelete, onPress, style }) => {
  const colors = useColors();
  const swipeableRef = useRef(null);

  const isIncome = item.type === 'income';
  const categoryName = item.category_name || item.category || (isIncome ? 'Gelir' : 'Gider');
  const icon = item.category_icon || (isIncome ? 'arrow-down-circle-outline' : 'cart-outline');
  const iconColor = item.category_color || (isIncome ? colors.income : colors.expense);

  const handleDelete = () => {
    swipeableRef.current?.close();
    Alert.alert(
      'İşlemi Sil',
      'Bu işlemi silmek istediğinize emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => onDelete && onDelete(item.id) },
      ]
    );
  };

  const renderRightActions = (progress, dragX) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity activeOpacity={0.8} onPress={handleDelete} style={styles.deleteButtonContainer}>
        <Animated.View style={[styles.deleteButton, { transform: [{ scale }] }]}>
          <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} rightThreshold={40}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPress && onPress(item)}
        style={[
          styles.rowContainer,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          style,
        ]}
      >
        <CategoryIconCircle icon={icon} color={iconColor} size={46} iconSize={22} />

        <View style={styles.contentContainer}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.note || categoryName}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {categoryName} • {formatDate(item.date)}
          </Text>
        </View>

        <View style={styles.amountContainer}>
          <Text
            style={[
              styles.amountText,
              { color: isIncome ? colors.income : colors.expense },
            ]}
          >
            {isIncome ? '+' : '-'}{formatCurrency(item.amount, item.currency)}
          </Text>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  deleteButtonContainer: {
    width: 70,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#E5484D',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TransactionRow;
