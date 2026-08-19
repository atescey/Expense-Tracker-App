import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../theme/useColors';

export const ScreenHeader = ({
  title = 'FinanceFlow',
  subtitle,
  variant = 'brand', // 'brand' | 'page' | 'greeting'
  userName = 'Kullanıcı',
  userAvatarUri,
  onBackPress,
  rightAction,
  style,
}) => {
  const colors = useColors();

  const getInitials = (str) => {
    if (!str) return 'K';
    const parts = str.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return str.substring(0, 2).toUpperCase();
  };

  return (
    <View style={[styles.headerContainer, style]}>
      <View style={styles.leftContainer}>
        {variant === 'page' && onBackPress ? (
          <TouchableOpacity onPress={onBackPress} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        ) : variant === 'brand' ? (
          <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="wallet" size={22} color={colors.income} />
          </View>
        ) : variant === 'greeting' ? (
          userAvatarUri ? (
            <Image source={{ uri: userAvatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={[styles.avatarBadge, { backgroundColor: colors.primaryMuted }]}>
              <Text style={[styles.avatarInitials, { color: colors.primary }]}>
                {getInitials(userName)}
              </Text>
            </View>
          )
        ) : null}

        <View>
          {variant === 'greeting' ? (
            <>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {subtitle || 'Hoş geldiniz'}
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {userName || 'Kullanıcı'}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
              {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
            </>
          )}
        </View>
      </View>

      {rightAction ? <View style={styles.rightContainer}>{rightAction}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  avatarBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '800',
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});


export default ScreenHeader;
