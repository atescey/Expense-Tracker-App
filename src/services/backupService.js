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
    if (Array.isArray(backupData.categories)) {
      for (const cat of backupData.categories) {
        await db.runAsync(
          `INSERT OR REPLACE INTO categories (id, name, icon, color, type, monthly_limit)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [cat.id, cat.name, cat.icon, cat.color, cat.type, cat.monthly_limit || 0]
        );
      }
    }

    if (Array.isArray(backupData.transactions)) {
      for (const tx of backupData.transactions) {
        const baseAmount = tx.amount_in_base_currency ?? tx.amount;
        const rate = tx.exchange_rate ?? 1.0;
        await db.runAsync(
          `INSERT OR REPLACE INTO transactions
           (id, amount, currency, amount_in_base_currency, exchange_rate, type, category_id, date, note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            tx.id,
            tx.amount,
            tx.currency || 'TRY',
            baseAmount,
            rate,
            tx.type,
            tx.category_id,
            tx.date,
            tx.note || '',
          ]
        );
      }
    }
  });

  return { success: true, count: backupData.transactions ? backupData.transactions.length : 0 };
}
