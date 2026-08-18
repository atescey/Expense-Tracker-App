import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { exportBackup, importBackup } from '../../services/backupService';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useColors } from '../../theme/useColors';

export default function BackupScreen({ navigation }) {
  const colors = useColors();
  const { loadTransactions, loadCategories } = useTransactionStore();
  const [autoBackup, setAutoBackup] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await exportBackup();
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
                Tüm işlemlerinizi ve kategorilerinizi yedek dosyası olarak kaydet.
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

        {/* Otomatik Yedekleme Card */}
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.cardTextGroup}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Otomatik Bulut Yedekleme</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Haftalık olarak cihaz belleğinde yedek tutar.
              </Text>
            </View>
            <Switch
              value={autoBackup}
              onValueChange={setAutoBackup}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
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
});
