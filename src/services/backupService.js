import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import { getDatabase } from "../database/db";

const BACKUP_FILE_NAME = "expense-tracker-backup.json";

/**
 * Tüm veritabanını (transactions + categories) JSON olarak export eder
 * ve sistem paylaşım menüsünü açar (kullanıcı dosyaya kaydeder/paylaşır).
 */
export async function exportBackup() {
  const db = await getDatabase();
  const transactions = await db.getAllAsync("SELECT * FROM transactions");
  const categories = await db.getAllAsync("SELECT * FROM categories");

  const backupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions,
    categories,
  };

  const fileUri = FileSystem.documentDirectory + BACKUP_FILE_NAME;
  await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(backupData, null, 2));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri);
  }

  return fileUri;
}

/**
 * Kullanıcının seçtiği JSON dosyasından veriyi geri yükler.
 * Mevcut veriyle çakışmaları önlemek için id bazlı INSERT OR REPLACE kullanılır.
 */
export async function importBackup() {
  const result = await DocumentPicker.getDocumentAsync({ type: "application/json" });
  if (result.canceled) return { success: false, reason: "cancelled" };

  const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
  const backupData = JSON.parse(fileContent);

  const db = await getDatabase();

  await db.withTransactionAsync(async () => {
    for (const cat of backupData.categories) {
      await db.runAsync(
        `INSERT OR REPLACE INTO categories (id, name, icon, color, type, monthly_limit, is_custom, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.icon, cat.color, cat.type, cat.monthly_limit, cat.is_custom, cat.created_at]
      );
    }
    for (const tx of backupData.transactions) {
      await db.runAsync(
        `INSERT OR REPLACE INTO transactions
         (id, type, amount, currency, amount_in_base_currency, exchange_rate, category_id, note, payment_method, date, is_recurring, recurring_interval, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tx.id, tx.type, tx.amount, tx.currency, tx.amount_in_base_currency, tx.exchange_rate,
          tx.category_id, tx.note, tx.payment_method, tx.date, tx.is_recurring, tx.recurring_interval,
          tx.created_at, tx.updated_at,
        ]
      );
    }
  });

  return { success: true, count: backupData.transactions.length };
}
