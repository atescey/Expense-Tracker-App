import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useTransactionStore } from '../../store/useTransactionStore';

export const AddTransactionScreen = ({ navigation }) => {
  const { addTransaction, currentCurrency } = useTransactionStore();

  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense'); // 'income' veya 'expense'
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState(1); // Örnek varsayılan kategori ID

  const handleSave = async () => {
    if (!amount || isNaN(amount)) {
      Alert.alert('Hata', 'Lütfen geçerli bir tutar girin.');
      return;
    }

    const newTransaction = {
      amount: parseFloat(amount),
      currency: currentCurrency,
      type,
      categoryId,
      date: new Date().toISOString(),
      note,
    };

    const result = await addTransaction(newTransaction);

    if (result.success) {
      Alert.alert('Başarılı', 'İşlem başarıyla kaydedildi.');
      setAmount('');
      setNote('');
      if (navigation?.goBack) {
        navigation.goBack(); // Önceki ekrana dön
      }
    } else {
      Alert.alert('Hata', 'İşlem kaydedilemedi: ' + result.error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Yeni İşlem Ekle</Text>

      {/* Gelir / Gider Seçim Sekmesi */}
      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[styles.typeButton, type === 'expense' && styles.activeExpense]}
          onPress={() => setType('expense')}
        >
          <Text style={[styles.typeText, type === 'expense' && styles.activeTypeText]}>Gider</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, type === 'income' && styles.activeIncome]}
          onPress={() => setType('income')}
        >
          <Text style={[styles.typeText, type === 'income' && styles.activeTypeText]}>Gelir</Text>
        </TouchableOpacity>
      </View>

      {/* Tutar Girişi */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tutar ({currentCurrency})</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
      </View>

      {/* Not / Açıklama */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Açıklama / Not</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: Market alışverişi"
          value={note}
          onChangeText={setNote}
        />
      </View>

      {/* Kaydet Butonu */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Kaydet</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  typeSelector: { flexDirection: 'row', marginBottom: 20, borderRadius: 8, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  typeButton: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeExpense: { backgroundColor: '#FF3B30' },
  activeIncome: { backgroundColor: '#34C759' },
  typeText: { fontSize: 16, fontWeight: '600', color: '#666' },
  activeTypeText: { color: '#fff' },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fafafa' },
  saveButton: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default AddTransactionScreen;
