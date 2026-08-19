import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';
import { Button } from '../../components/common/Button';
import { useColors } from '../../theme/useColors';

const { width } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }) {
  const colors = useColors();

  const handleStart = async () => {
    try {
      await AsyncStorage.setItem('onboarding_completed', 'true');
    } catch (e) {
      console.error('AsyncStorage error:', e);
    }
    navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Soft Gradient Background Top Area */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <Svg height="50%" width={width}>
          <Defs>
            <SvgGradient id="topGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="0.18" />
              <Stop offset="0.6" stopColor={colors.primaryMuted} stopOpacity="0.10" />
              <Stop offset="1" stopColor={colors.background} stopOpacity="0" />
            </SvgGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height="100%" fill="url(#topGradient)" />
        </Svg>
      </View>

      {/* Top Graphic Illustration Header Area */}
      <View style={styles.graphicContainer}>
        <View style={[styles.gradientBgCircle, { backgroundColor: colors.primaryMuted }]}>
          <View style={[styles.innerGraphicCircle, { backgroundColor: colors.primary }]}>
            <Ionicons name="wallet-outline" size={64} color={colors.textOnPrimary} />
          </View>

          {/* Floating abstract badges */}
          <View style={[styles.floatingBadge, styles.badgeTopRight, { backgroundColor: colors.surface }]}>
            <Ionicons name="trending-up" size={20} color={colors.income} />
            <Text style={[styles.badgeText, { color: colors.textPrimary }]}>+%28.4</Text>
          </View>

          <View style={[styles.floatingBadge, styles.badgeBottomLeft, { backgroundColor: colors.surface }]}>
            <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.textPrimary }]}>Güvenli</Text>
          </View>
        </View>
      </View>

      {/* Content Section */}
      <View style={styles.contentContainer}>
        <View style={styles.textGroup}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Paranızın kontrolünü{'\n'}elinize alın
          </Text>

          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Verilerinizi oluşturmak ve finansal özgürlüğe güvenle ulaşmak için akıllı araçlar ve içgörüler.
          </Text>
        </View>

        <View style={styles.actionContainer}>
          <Button
            title="Başla"
            variant="primary"
            onPress={handleStart}
            size="large"
            style={styles.startButton}
          />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleStart}
            style={styles.loginLink}
          >
            <Text style={[styles.loginLinkText, { color: colors.primary }]}>
              Mevcut hesaba giriş yap
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  graphicContainer: {
    flex: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  gradientBgCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerGraphicCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00007B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  floatingBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  badgeTopRight: {
    top: 20,
    right: -10,
  },
  badgeBottomLeft: {
    bottom: 20,
    left: -10,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
    paddingBottom: 40,
  },
  textGroup: {
    gap: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  actionContainer: {
    gap: 16,
  },
  startButton: {
    width: '100%',
    minHeight: 52,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  loginLinkText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

