import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../store/useThemeStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { Card } from '../../components/common/Card';
import { useColors } from '../../theme/useColors';

export default function SettingsScreen({ navigation }) {
  const colors = useColors();
  const { isDark, mode, setMode } = useThemeStore();
  const { currentCurrency } = useTransactionStore();

  const handleToggleDark = (value) => {
    setMode(value ? 'dark' : 'light');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader variant="brand" title="Ayarlar" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* HESAP GRUBU */}
        <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>HESAP</Text>
        <Card style={styles.groupCard}>
          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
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

          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="cash-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Para Birimi</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Aktif: {currentCurrency}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* TERCİHLER GRUBU */}
        <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>TERCİHLER</Text>
        <Card style={styles.groupCard}>
          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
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
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Son yedekleme: Bugün, 09:41</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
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
});
