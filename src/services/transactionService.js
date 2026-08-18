import { getDatabase } from '../database/db';

export const insertTransaction = async ({ amount, currency = 'TRY', type, categoryId, date, note }) => {
  try {
    const db = await getDatabase();
    const result = await db.runAsync(
      `INSERT INTO transactions (amount, currency, type, category_id, date, note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [amount, currency, type, categoryId, date || new Date().toISOString(), note || '']
    );
    return { success: true, insertId: result.lastInsertRowId };
  } catch (error) {
    console.error('İşlem eklenirken hata oluştu:', error);
    return { success: false, error: error.message };
  }
};

export const fetchTransactionsFromDb = async () => {
  try {
    const db = await getDatabase();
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

export const deleteTransactionFromDb = async (id) => {
  try {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
    return { success: true };
  } catch (error) {
    console.error('İşlem silinirken hata oluştu:', error);
    return { success: false, error: error.message };
  }
};

export const fetchCategoriesFromDb = async () => {
  try {
    const db = await getDatabase();
    const categories = await db.getAllAsync('SELECT * FROM categories ORDER BY id ASC');
    return { success: true, data: categories };
  } catch (error) {
    console.error('Kategoriler çekilirken hata oluştu:', error);
    return { success: false, data: [] };
  }
};

export const insertCategoryInDb = async ({ name, type, icon, color, monthlyLimit = 0 }) => {
  try {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO categories (name, type, icon, color, monthly_limit) VALUES (?, ?, ?, ?, ?)',
      [name, type, icon || 'grid-outline', color || '#00007B', monthlyLimit]
    );
    return { success: true, insertId: result.lastInsertRowId };
  } catch (error) {
    console.error('Kategori eklenirken hata:', error);
    return { success: false, error: error.message };
  }
};

export const deleteCategoryFromDb = async (id) => {
  try {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
    return { success: true };
  } catch (error) {
    console.error('Kategori silinirken hata:', error);
    return { success: false, error: error.message };
  }
};
