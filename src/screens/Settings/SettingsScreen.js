import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemeStore } from '../../store/useThemeStore';
import { useCurrencyStore } from '../../store/useCurrencyStore';
import { SUPPORTED_CURRENCIES } from '../../constants/categories';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { useColors } from '../../theme/useColors';

export default function SettingsScreen({ navigation }) {
  const colors = useColors();
  const { isDark, setMode } = useThemeStore();
  const { displayCurrency, setDisplayCurrency } = useCurrencyStore();
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [lastBackupText, setLastBackupText] = useState('Henüz yapılmadı');

  useEffect(() => {
    loadLastBackup();
  }, []);

  const loadLastBackup = async () => {
    try {
      const saved = await AsyncStorage.getItem('last_backup_at');
      if (saved) {
        const d = new Date(saved);
        setLastBackupText(`${d.toLocaleDateString('tr-TR')} ${d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`);
      }
    } catch (e) {
      console.warn('Last backup load error:', e);
    }
  };

  const handleToggleDark = (value) => {
    setMode(value ? 'dark' : 'light');
  };

  const handlePlaceholder = (title, message) => {
    Alert.alert(title, message);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="Ayarlar" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* HESAP GRUBU */}
        <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>HESAP</Text>
        <Card style={styles.groupCard}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Profile')}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="person-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Profil</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Kişisel bilgiler, e-posta</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setCurrencyModalVisible(true)}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="cash-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Varsayılan Para Birimi</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Aktif: {displayCurrency}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* TERCİHLER GRUBU */}
        <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>TERCİHLER</Text>
        <Card style={styles.groupCard}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Notifications')}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="notifications-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Bildirimler</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Harcama uyarıları, özetler</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="moon-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Karanlık Mod</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Koyu tema görünümü</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: '#E4E3F5', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {/* SİSTEM GRUBU */}
        <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>SİSTEM</Text>
        <Card style={styles.groupCard}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Backup')}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Yedekle ve Senkronize Et</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Son yedekleme: {lastBackupText}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Security')}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="finger-print-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Güvenlik</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Face ID, PIN kilidi</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>


          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Categories')}
            style={styles.settingRow}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="grid-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Kategori Yönetimi</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Kategorileri düzenle ve ekle</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>
      </ScrollView>

      {/* Currency Selection Modal */}
      <Modal
        visible={currencyModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCurrencyModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setCurrencyModalVisible(false)}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.dragHandle} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Varsayılan Para Birimi Seçin
            </Text>

            {SUPPORTED_CURRENCIES.map((item) => {
              const isSelected = displayCurrency === item.code;
              return (
                <TouchableOpacity
                  key={item.code}
                  activeOpacity={0.7}
                  onPress={() => {
                    setDisplayCurrency(item.code);
                    setCurrencyModalVisible(false);
                  }}
                  style={[
                    styles.currencyRow,
                    isSelected && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <View style={[styles.currencySymbolBadge, { backgroundColor: colors.primaryMuted }]}>
                    <Text style={[styles.currencyBadgeText, { color: colors.primary }]}>
                      {item.symbol}
                    </Text>
                  </View>

                  <View style={styles.currencyRowText}>
                    <Text style={[styles.currencyCodeText, { color: colors.textPrimary }]}>
                      {item.code}
                    </Text>
                    <Text style={[styles.currencyNameText, { color: colors.textSecondary }]}>
                      {item.name}
                    </Text>
                  </View>

                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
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
    paddingBottom: 100,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
    padding: 6,
    borderRadius: 22,
    marginBottom: 6,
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CCCCCC',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  currencySymbolBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  currencyBadgeText: {
    fontSize: 18,
    fontWeight: '800',
  },
  currencyRowText: {
    flex: 1,
  },
  currencyCodeText: {
    fontSize: 16,
    fontWeight: '700',
  },
  currencyNameText: {
    fontSize: 13,
    marginTop: 2,
  },
});

