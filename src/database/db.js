// src/database/db.js
import * as SQLite from 'expo-sqlite';
import { createTables } from './schema';

// Veritabanı bağlantısını açıyoruz
const db = SQLite.openDatabaseSync('expenseTracker.db');

export const initDatabase = async () => {
  try {
    await db.execAsync(createTables);
    console.log('Veritabanı ve tablolar başarıyla oluşturuldu.');
  } catch (error) {
    console.error('Veritabanı başlatılırken hata oluştu:', error);
  }
};

export const getDB = async () => db;

export default db;
