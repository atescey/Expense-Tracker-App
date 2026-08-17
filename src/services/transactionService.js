// src/services/transactionService.js
import db from '../database/db';

/**
 * Yeni bir gelir veya gider ekler.
 */
export const insertTransaction = async ({ amount, currency, type, categoryId, date, note }) => {
  try {
    const statement = await db.prepareAsync(`
      INSERT INTO transactions (amount, currency, type, category_id, date, note)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = await statement.executeAsync([amount, currency, type, categoryId, date, note]);
    await statement.finalizeAsync();
    
    return { success: true, insertId: result.lastInsertRowId };
  } catch (error) {
    console.error('İşlem eklenirken hata oluştu:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Tüm işlemleri veritabanından çeker.
 */
export const fetchTransactionsFromDb = async () => {
  try {
    const allRows = await db.getAllAsync(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      ORDER BY t.date DESC
    `);
    return { success: true, data: allRows };
  } catch (error) {
    console.error('İşlemler çekilirken hata oluştu:', error);
    return { success: false, data: [] };
  }
};
