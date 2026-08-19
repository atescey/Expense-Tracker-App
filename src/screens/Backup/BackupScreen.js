import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { exportBackup, importBackup } from '../../services/backupService';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Chip } from '../../components/common/Chip';
import { useColors } from '../../theme/useColors';

export default function BackupScreen({ navigation }) {
  const colors = useColors();
  const { loadTransactions, loadCategories } = useTransactionStore();
  const [autoBackup, setAutoBackup] = useState(true);
  const [frequency, setFrequency] = useState('weekly'); // 'daily' | 'weekly'
  const [lastBackupDate, setLastBackupDate] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedDate = await AsyncStorage.getItem('last_backup_at');
      if (savedDate) setLastBackupDate(savedDate);

      const savedAuto = await AsyncStorage.getItem('auto_backup_enabled');
      if (savedAuto !== null) setAutoBackup(savedAuto === 'true');

      const savedFreq = await AsyncStorage.getItem('backup_frequency');
      if (savedFreq) setFrequency(savedFreq);
    } catch (e) {
      console.warn('Backup settings load error:', e);
    }
  };

  const handleToggleAutoBackup = async (val) => {
    setAutoBackup(val);
    try {
      await AsyncStorage.setItem('auto_backup_enabled', String(val));
    } catch (e) {
      console.warn('Error saving auto backup pref:', e);
    }
  };

  const handleSelectFrequency = async (freq) => {
    setFrequency(freq);
    try {
      await AsyncStorage.setItem('backup_frequency', freq);
    } catch (e) {
      console.warn('Error saving backup freq:', e);
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await exportBackup();
      const nowIso = new Date().toISOString();
      await AsyncStorage.setItem('last_backup_at', nowIso);
      setLastBackupDate(nowIso);
      Alert.alert('Başarılı', 'Yedek dosyası dışa aktarıldı ve paylaşıldı.');
    } catch (error) {
      Alert.alert('Hata', 'Yedekleme dışa aktarılırken bir hata oluştu: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    Alert.alert(
      'Yedeği Geri Yükle',
      'Yedek dosyasındaki veriler mevcut veritabanına eklenecektir. Devam etmek istiyor musunuz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Geri Yükle',
          onPress: async () => {
            try {
              setIsImporting(true);
              const result = await importBackup();
              if (result.success) {
                await loadTransactions();
                await loadCategories();
                Alert.alert('Başarılı', `${result.count || 0} adet işlem başarıyla veritabanına aktarıldı.`);
              } else if (result.reason !== 'cancelled') {
                Alert.alert('Hata', 'Yedek içe aktarılamadı.');
              }
            } catch (error) {
              Alert.alert('Hata', 'İçe aktarma hatası: ' + error.message);
            } finally {
              setIsImporting(false);
            }
          },
        },
      ]
    );
  };

  const formattedLastDate = lastBackupDate
    ? `${new Date(lastBackupDate).toLocaleDateString('tr-TR')} ${new Date(lastBackupDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`
    : 'Henüz yedekleme alınmadı';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        variant="page"
        title="Yedekleme"
        subtitle="Verilerinizi güvenle dışa/içe aktarın"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Dışa Aktar Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="cloud-download-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.cardTextGroup}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Dışa Aktar (JSON)</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Son yedekleme: {formattedLastDate}
              </Text>
            </View>
          </View>
          <Button
            title="Yedek Oluştur ve Paylaş"
            onPress={handleExport}
            loading={isExporting}
            style={styles.actionButton}
          />
        </Card>

        {/* İçe Aktar Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.cardTextGroup}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>İçe Aktar</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Önceden aldığınız JSON yedek dosyasından verilerinizi geri yükleyin.
              </Text>
            </View>
          </View>
          <Button
            title="Yedek Dosyası Seç"
            onPress={handleImport}
            variant="outline"
            loading={isImporting}
            style={styles.actionButton}
          />
        </Card>

        {/* Otomatik Yedekleme & Sıklık Seçici Card */}
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.cardTextGroup}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Otomatik Bulut Yedekleme</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Verilerinizi düzenli aralıklarla cihazınızda saklar.
              </Text>
            </View>
            <Switch
              value={autoBackup}
              onValueChange={handleToggleAutoBackup}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {autoBackup ? (
            <View style={styles.frequencyArea}>
              <Text style={[styles.frequencyLabel, { color: colors.textSecondary }]}>Yedekleme Sıklığı</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Günlük"
                  selected={frequency === 'daily'}
                  onPress={() => handleSelectFrequency('daily')}
                />
                <Chip
                  label="Haftalık"
                  selected={frequency === 'weekly'}
                  onPress={() => handleSelectFrequency('weekly')}
                />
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
    gap: 16,
  },
  card: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 16,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextGroup: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  actionButton: {
    marginTop: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  frequencyArea: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F8',
  },
  frequencyLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
});

