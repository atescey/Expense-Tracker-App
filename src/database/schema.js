export const createTables = `
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'income' veya 'expense'
    icon TEXT,
    color TEXT,
    monthly_limit REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'TRY',
    type TEXT NOT NULL, -- 'income' veya 'expense'
    category_id INTEGER,
    date TEXT NOT NULL,
    note TEXT,
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
  );
`;

export const CREATE_TABLES_SQL = createTables;
