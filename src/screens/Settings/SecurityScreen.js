import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { useColors } from '../../theme/useColors';
import { getSetting, setSetting } from '../../database/db';

export default function SecurityScreen({ navigation }) {
  const colors = useColors();
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [storedPinHash, setStoredPinHash] = useState('');

  // Pin setup/verification modal state
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinMode, setPinMode] = useState('CREATE_STEP_1'); // 'CREATE_STEP_1' | 'CREATE_STEP_2' | 'DISABLE_VERIFY'
  const [enteredPin1, setEnteredPin1] = useState('');
  const [currentPinInput, setCurrentPinInput] = useState('');

  useEffect(() => {
    loadSecuritySettings();
  }, []);

  const loadSecuritySettings = async () => {
    try {
      const bio = await getSetting('security_biometric_enabled');
      const pinEn = await getSetting('security_pin_enabled');
      const hash = await getSetting('security_pin_hash');

      setBiometricEnabled(bio === 'true');
      setPinEnabled(pinEn === 'true');
      if (hash) setStoredPinHash(hash);
    } catch (e) {
      console.error('Güvenlik ayarları yükleme hatası:', e);
    }
  };

  const hashPin = async (pinStr) => {
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      pinStr
    );
  };

  const handleBiometricToggle = async (val) => {
    if (val) {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (!hasHardware || !isEnrolled) {
          Alert.alert(
            'Biyometrik Kimlik Bulunamadı',
            'Cihazınızda Face ID/parmak izi donanımı veya aktif kaydı bulunamadı.'
          );
          return;
        }

        const res = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Face ID / Parmak İzi İle Kimliğinizi Doğrulayın',
          fallbackLabel: 'İptal',
        });

        if (res.success) {
          setBiometricEnabled(true);
          await setSetting('security_biometric_enabled', 'true');
        }
      } catch (e) {
        console.error('Biyometrik doğrulama hatası:', e);
      }
    } else {
      setBiometricEnabled(false);
      await setSetting('security_biometric_enabled', 'false');
    }
  };

  const handlePinToggle = async (val) => {
    if (val) {
      // Start PIN creation
      setEnteredPin1('');
      setCurrentPinInput('');
      setPinMode('CREATE_STEP_1');
      setPinModalVisible(true);
    } else {
      // Start PIN disable verification
      setCurrentPinInput('');
      setPinMode('DISABLE_VERIFY');
      setPinModalVisible(true);
    }
  };

  const handleKeyPress = async (digit) => {
    if (currentPinInput.length >= 4) return;
    const newInput = currentPinInput + digit;
    setCurrentPinInput(newInput);

    if (newInput.length === 4) {
      setTimeout(async () => {
        if (pinMode === 'CREATE_STEP_1') {
          setEnteredPin1(newInput);
          setCurrentPinInput('');
          setPinMode('CREATE_STEP_2');
        } else if (pinMode === 'CREATE_STEP_2') {
          if (newInput === enteredPin1) {
            const h = await hashPin(newInput);
            await setSetting('security_pin_hash', h);
            await setSetting('security_pin_enabled', 'true');
            setStoredPinHash(h);
            setPinEnabled(true);
            setPinModalVisible(false);
            Alert.alert('Başarılı', 'PIN kilidi etkinleştirildi.');
          } else {
            Alert.alert('Eşleşme Hatası', 'Girdiğiniz PIN\'ler eşleşmedi. Lütfen tekrar deneyin.');
            setCurrentPinInput('');
            setEnteredPin1('');
            setPinMode('CREATE_STEP_1');
          }
        } else if (pinMode === 'DISABLE_VERIFY') {
          const h = await hashPin(newInput);
          if (h === storedPinHash) {
            await setSetting('security_pin_enabled', 'false');
            await setSetting('security_pin_hash', '');
            setPinEnabled(false);
            setStoredPinHash('');
            setPinModalVisible(false);
            Alert.alert('Başarılı', 'PIN kilidi kaldırıldı.');
          } else {
            Alert.alert('Hatalı PIN', 'Girdiğiniz PIN yanlış.');
            setCurrentPinInput('');
          }
        }
      }, 150);
    }
  };

  const handleDeleteDigit = () => {
    if (currentPinInput.length > 0) {
      setCurrentPinInput(currentPinInput.slice(0, -1));
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        variant="page"
        title="Güvenlik"
        subtitle="Uygulama kilit ve doğrulama seçenekleri"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={[styles.infoBanner, { backgroundColor: colors.primaryMuted }]}>
          <Ionicons name="shield-checkmark-outline" size={22} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.primary }]}>
            Kilit aktif edildiğinde, uygulama arka plandan öne geldiğinde kimlik doğrulaması istenir.
          </Text>
        </View>

        {/* Security Options Card */}
        <Card style={styles.card}>
          {/* Face ID / Fingerprint */}
          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="scan-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Face ID / Parmak İzi</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Biyometrik doğrulama ile açılış yapın
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* PIN Lock */}
          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="keypad-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>PIN ile Kilitle</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                4 haneli özel güvenlik PIN'i kullanın
              </Text>
            </View>
            <Switch
              value={pinEnabled}
              onValueChange={handlePinToggle}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>
      </ScrollView>

      {/* Custom PIN Pad Modal */}
      <Modal
        visible={pinModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPinModalVisible(false)}
      >
        <SafeAreaView style={[styles.pinModalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.pinModalHeader}>
            <TouchableOpacity onPress={() => setPinModalVisible(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.pinModalContent}>
            <Text style={[styles.pinTitle, { color: colors.textPrimary }]}>
              {pinMode === 'CREATE_STEP_1'
                ? 'Yeni 4 Haneli PIN Girin'
                : pinMode === 'CREATE_STEP_2'
                ? 'PIN\'i Tekrar Girerek Doğrulayın'
                : 'Mevcut PIN\'inizi Girin'}
            </Text>

            {/* Dots */}
            <View style={styles.dotsRow}>
              {[0, 1, 2, 3].map((idx) => {
                const filled = currentPinInput.length > idx;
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

            {/* Keypad */}
            <View style={styles.keypad}>
              {[
                ['1', '2', '3'],
                ['4', '5', '6'],
                ['7', '8', '9'],
                ['', '0', 'delete'],
              ].map((row, rIdx) => (
                <View key={rIdx} style={styles.keypadRow}>
                  {row.map((item, cIdx) => {
                    if (!item) {
                      return <View key={cIdx} style={styles.keyButton} />;
                    }
                    if (item === 'delete') {
                      return (
                        <TouchableOpacity
                          key={cIdx}
                          onPress={handleDeleteDigit}
                          style={[styles.keyButton]}
                        >
                          <Ionicons name="backspace-outline" size={24} color={colors.textPrimary} />
                        </TouchableOpacity>
                      );
                    }
                    return (
                      <TouchableOpacity
                        key={cIdx}
                        onPress={() => handleKeyPress(item)}
                        style={[styles.keyButton, { backgroundColor: colors.surfaceMuted }]}
                      >
                        <Text style={[styles.keyText, { color: colors.textPrimary }]}>{item}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 10,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  card: {
    padding: 8,
    borderRadius: 22,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginLeft: 68,
    marginRight: 14,
  },
  pinModalContainer: {
    flex: 1,
  },
  pinModalHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'flex-end',
  },
  closeBtn: {
    padding: 6,
  },
  pinModalContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  pinTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 30,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 40,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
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
