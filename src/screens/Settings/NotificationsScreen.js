import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  TextInput,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { useColors } from '../../theme/useColors';
import { getSetting, setSetting } from '../../database/db';

const DEFAULT_PREFS = {
  budgetAlerts: true,
  dailyReminder: false,
  weeklySummary: true,
  largeTransactionAlert: true,
};

export default function NotificationsScreen({ navigation }) {
  const colors = useColors();
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [threshold, setThreshold] = useState('1000');
  const [hasPermission, setHasPermission] = useState(true);

  useEffect(() => {
    checkPermissions();
    loadPreferences();
  }, []);

  const checkPermissions = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      setHasPermission(finalStatus === 'granted');
    } catch (e) {
      console.warn('Notification permission error:', e);
      setHasPermission(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const savedPrefs = await getSetting('notification_preferences');
      const savedThreshold = await getSetting('large_transaction_threshold');

      if (savedPrefs) {
        setPrefs(JSON.parse(savedPrefs));
      }
      if (savedThreshold) {
        setThreshold(savedThreshold);
      }
    } catch (e) {
      console.error('Bildirim tercihleri yükleme hatası:', e);
    }
  };

  const updateToggle = async (key, val) => {
    const newPrefs = { ...prefs, [key]: val };
    setPrefs(newPrefs);
    try {
      await setSetting('notification_preferences', JSON.stringify(newPrefs));
    } catch (e) {
      console.error('Bildirim tercihi kaydetme hatası:', e);
    }
  };

  const updateThreshold = async (val) => {
    setThreshold(val);
    try {
      await setSetting('large_transaction_threshold', val);
    } catch (e) {
      console.error('Threshold kaydetme hatası:', e);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        variant="page"
        title="Bildirimler"
        subtitle="Harcama ve özet uyarılarını yönetin"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!hasPermission ? (
          <View style={[styles.warningBanner, { backgroundColor: colors.expenseBg }]}>
            <Ionicons name="warning-outline" size={22} color={colors.expense} />
            <View style={styles.warningTextContainer}>
              <Text style={[styles.warningTitle, { color: colors.expense }]}>
                Bildirimlere izin verilmedi
              </Text>
              <Text style={[styles.warningSub, { color: colors.textSecondary }]}>
                Bildirim uyarılarını almak için cihaz ayarlarından izinleri açabilirsiniz.
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openSettings()}
                style={styles.settingsLink}
              >
                <Text style={[styles.settingsLinkText, { color: colors.primary }]}>
                  Ayarlara Git →
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="pie-chart-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Bütçe Uyarıları</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Kategori limitine yaklaştığınızda bildirim alın
              </Text>
            </View>
            <Switch
              value={prefs.budgetAlerts}
              onValueChange={(val) => updateToggle('budgetAlerts', val)}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Günlük Hatırlatma</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Her akşam işlemlerinizi girmeniz için hatırlatılır
              </Text>
            </View>
            <Switch
              value={prefs.dailyReminder}
              onValueChange={(val) => updateToggle('dailyReminder', val)}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="stats-chart-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Haftalık Özet</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Her Pazar haftalık harcama özetiniz gönderilir
              </Text>
            </View>
            <Switch
              value={prefs.weeklySummary}
              onValueChange={(val) => updateToggle('weeklySummary', val)}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="alert-circle-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Büyük İşlem Uyarısı</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Belirli bir tutarın üzerindeki işlemlerde anında bildirim
              </Text>
            </View>
            <Switch
              value={prefs.largeTransactionAlert}
              onValueChange={(val) => updateToggle('largeTransactionAlert', val)}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {prefs.largeTransactionAlert ? (

            <View style={styles.thresholdRow}>
              <Text style={[styles.thresholdLabel, { color: colors.textSecondary }]}>
                Uyarı Eşik Tutarı:
              </Text>
              <View style={[styles.thresholdInputContainer, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.currencyPrefix, { color: colors.primary }]}>₺</Text>
                <TextInput
                  style={[styles.thresholdInput, { color: colors.textPrimary }]}
                  placeholder="1000"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={threshold}
                  onChangeText={updateThreshold}
                />
                <Text style={[styles.thresholdSuffix, { color: colors.textSecondary }]}>üzeri</Text>
              </View>
            </View>
          ) : null}
        </Card>
      </ScrollView>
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
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 16,
    gap: 12,
    marginBottom: 16,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  warningSub: {
    fontSize: 12,
    lineHeight: 18,
  },
  settingsLink: {
    marginTop: 8,
  },
  settingsLinkText: {
    fontSize: 13,
    fontWeight: '700',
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
    paddingRight: 8,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    marginLeft: 68,
    marginRight: 14,
  },
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
    marginLeft: 54,
  },
  thresholdLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  thresholdInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 38,
    gap: 6,
  },
  currencyPrefix: {
    fontSize: 14,
    fontWeight: '800',
  },
  thresholdInput: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 60,
    textAlign: 'center',
  },
  thresholdSuffix: {
    fontSize: 12,
    fontWeight: '600',
  },
});
