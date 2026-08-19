import * as SQLite from "expo-sqlite";
import * as FileSystem from "expo-file-system";
import { CREATE_TABLES_SQL, createTables } from "./schema";
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from "../constants/categories";

let dbInstance = null;
let initPromise = null;

export async function getDB() {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const dbDirectory = FileSystem.documentDirectory + "SQLite/";
      const dirInfo = await FileSystem.getInfoAsync(dbDirectory);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dbDirectory, { intermediates: true });
      }

      const db = await SQLite.openDatabaseAsync("expense_tracker.db", undefined, dbDirectory);
      const sql = CREATE_TABLES_SQL || createTables;
      await db.execAsync(sql);

      try {
        await db.execAsync(`
          ALTER TABLE transactions ADD COLUMN amount_in_base_currency REAL;
        `);
      } catch (e) {}
      try {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT
          );
        `);
      } catch (e) {}


      await seedDefaultCategoriesIfEmpty(db);

      dbInstance = db;
      return db;
    } catch (error) {
      console.error("Veritabanı başlatılırken hata oluştu:", error);
      initPromise = null;
      throw error;
    }
  })();

  return initPromise;
}

export async function getSetting(key) {
  try {
    const db = await getDB();
    const row = await db.getFirstAsync("SELECT value FROM app_settings WHERE key = ?", [key]);
    return row ? row.value : null;
  } catch (e) {
    console.error("getSetting error:", e);
    return null;
  }
}

export async function setSetting(key, value) {
  try {
    const db = await getDB();
    const strVal = value === null || value === undefined ? "" : String(value);
    await db.runAsync("INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)", [key, strVal]);
    return true;
  } catch (e) {
    console.error("setSetting error:", e);
    return false;
  }
}

async function seedDefaultCategoriesIfEmpty(db) {
  try {
    const row = await db.getFirstAsync("SELECT COUNT(*) as count FROM categories");
    if (row?.count > 0) return;

    const insert = async (cat, type) => {
      await db.runAsync(
        `INSERT INTO categories (name, icon, color, type)
         VALUES (?, ?, ?, ?)`,
        [cat.name, cat.icon, cat.color, type]
      );
    };

    for (const cat of DEFAULT_EXPENSE_CATEGORIES) await insert(cat, cat.type || "expense");
    for (const cat of DEFAULT_INCOME_CATEGORIES) await insert(cat, cat.type || "income");
    console.log("Varsayılan kategoriler SQLite veritabanına yüklendi.");
  } catch (error) {
    console.error("Kategori seed işlemi sırasında hata:", error);
  }
}

export const getDatabase = getDB;
export const initDatabase = getDB;
export default getDB;

