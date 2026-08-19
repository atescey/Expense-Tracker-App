import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import { useColors } from '../../theme/useColors';
import { getSetting } from '../../database/db';

export default function LockScreen({ onUnlock }) {
  const colors = useColors();
  const [pinInput, setPinInput] = useState('');
  const [storedHash, setStoredHash] = useState('');
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    initLockScreen();
  }, []);

  const initLockScreen = async () => {
    try {
      const bio = await getSetting('security_biometric_enabled');
      const pinEn = await getSetting('security_pin_enabled');
      const hash = await getSetting('security_pin_hash');

      const isBio = bio === 'true';
      const isPin = pinEn === 'true';

      setBiometricEnabled(isBio);
      setPinEnabled(isPin);
      if (hash) setStoredHash(hash);

      if (isBio) {
        triggerBiometricAuth();
      }
    } catch (e) {
      console.error('LockScreen init error:', e);
    }
  };

  const triggerBiometricAuth = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const res = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Uygulama Kilidini Açın',
          cancelLabel: 'PIN İle Aç',
        });

        if (res.success) {
          onUnlock();
        }
      }
    } catch (e) {
      console.warn('Biometric auth error:', e);
    }
  };

  const handleKeyPress = async (digit) => {
    if (pinInput.length >= 4) return;
    setErrorMessage('');
    const newInput = pinInput + digit;
    setPinInput(newInput);

    if (newInput.length === 4) {
      setTimeout(async () => {
        const hash = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          newInput
        );

        if (hash === storedHash) {
          onUnlock();
        } else {
          setErrorMessage('Yanlış PIN. Lütfen tekrar deneyin.');
          setPinInput('');
        }
      }, 100);
    }
  };

  const handleDeleteDigit = () => {
    if (pinInput.length > 0) {
      setPinInput(pinInput.slice(0, -1));
      setErrorMessage('');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerArea}>
        <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
          <Ionicons name="wallet" size={32} color={colors.income} />
        </View>
        <Text style={[styles.appName, { color: colors.textPrimary }]}>FinanceFlow</Text>
        <Text style={[styles.title, { color: colors.textSecondary }]}>
          Güvenlik Kimlik Doğrulaması
        </Text>
      </View>

      {/* Dots Indicator */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((idx) => {
          const filled = pinInput.length > idx;
          return (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor: filled ? colors.primary : colors.surfaceMuted,
                  borderColor: filled ? colors.primary : colors.border,
                },
              ]}
            />
          );
        })}
      </View>

      {errorMessage ? (
        <Text style={[styles.errorText, { color: colors.expense }]}>{errorMessage}</Text>
      ) : null}

      {/* Numeric Keypad */}
      <View style={styles.keypad}>
        {[
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
          ['bio', '0', 'delete'],
        ].map((row, rIdx) => (
          <View key={rIdx} style={styles.keypadRow}>
            {row.map((item, cIdx) => {
              if (item === 'bio') {
                if (biometricEnabled) {
                  return (
                    <TouchableOpacity
                      key={cIdx}
                      onPress={triggerBiometricAuth}
                      style={[styles.keyButton, { backgroundColor: colors.primaryMuted }]}
                    >
                      <Ionicons name="scan-outline" size={24} color={colors.primary} />
                    </TouchableOpacity>
                  );
                }
                return <View key={cIdx} style={styles.keyButton} />;
              }
              if (item === 'delete') {
                return (
                  <TouchableOpacity
                    key={cIdx}
                    onPress={handleDeleteDigit}
                    style={styles.keyButton}
                  >
                    <Ionicons name="backspace-outline" size={24} color={colors.textPrimary} />
                  </TouchableOpacity>
                );
              }
              return (
                <TouchableOpacity
                  key={cIdx}
                  onPress={() => handleKeyPress(item)}
                  style={[styles.keyButton, { backgroundColor: colors.surface }]}
                >
                  <Text style={[styles.keyText, { color: colors.textPrimary }]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 14,
  },
  keypad: {
    width: '100%',
    maxWidth: 280,
    gap: 16,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  keyButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 24,
    fontWeight: '700',
  },
});
