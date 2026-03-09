import * as SQLITEDB from "expo-sqlite";

let db;

export const openDB = async () => {
  if (!db) {
    db = SQLITEDB.openDatabaseAsync("myDuka.db");
  }
  return db;
};

export const initDB = async () => {
  const db = await openDB();

  await db.execAsync(`PRAGMA foreign_keys = ON;`);
  // await db.execAsync(`DROP TABLE products;
  //       DROP TABLE shops;
  //       DROP TABLE sales;
  //       DROP TABLE saleItems;`);
  // await db.execAsync(`
  //         DROP TABLE sales;`);

  //   const tables = await db.getAllAsync(`
  //   SELECT name FROM sqlite_master WHERE type='table';
  // `);

  // console.log(tables);

  //   // create tables
  await db.execAsync(
    `
        CREATE TABLE IF NOT EXISTS shops (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );

        CREATE TABLE IF NOT EXISTS products(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            buying_price REAL NOT NULL,
            selling_price REAL NOT NULL,
            profit REAL NOT NULL,
            stock INTEGER,
            shop_id INTEGER REFERENCES shops(id) ON DELETE CASCADE,
            description TEXT,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );

        CREATE TABLE IF NOT EXISTS sales(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            profit REAL NOT NULL,
            discount REAL,
            payment_method TEXT NOT NULL,
            total REAL NOT NULL,
            shop_id INTEGER REFERENCES shops(id) ON DELETE CASCADE,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT

        );

        CREATE TABLE IF NOT EXISTS saleItems(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            quantity INTEGER NOT NULL,
            sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
            product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );`,
  );

  // const rows = await db.getAllAsync(
  //   `SELECT id, deleted, synced FROM products;`
  // );
  // console.log(rows);
};

// Shops ----------------------------------------------------------------------------

export const addNewShop = async (name, description, createdAt) => {
  const db = await openDB();

  await db.runAsync(
    `
    INSERT INTO shops (name,description,createdAt) VALUES (?,?,?);
    `,
    [name, description, createdAt],
  );
};
export const addNewShopFromBackend = async (
  name,
  description,
  createdAt,
  id,
) => {
  const db = await openDB();

  await db.runAsync(
    `
    INSERT OR REPLACE INTO shops (name,description,createdAt,id) VALUES (?,?,?,?);
    `,
    [name, description, createdAt, id],
  );
};

export const getDBshops = async () => {
  const db = await openDB();
  const rows = await db.getAllAsync(`SELECT * FROM shops WHERE deleted=0;`);
  if (rows) {
    return rows;
  } else {
    return [];
  }
};
export const getAllDBshops = async () => {
  const db = await openDB();
  const rows = await db.getAllAsync(`SELECT * FROM shops;`);
  return rows;
};
export const getDBshop = async (shopID) => {
  const db = await openDB();
  const rows = await db.getAllAsync(`SELECT * FROM shops WHERE id=?;`, [
    shopID,
  ]);
  return rows[0];
};

export const deleteShop = async (shopID) => {
  const db = await openDB();
  await db.runAsync(`DELETE FROM shops WHERE id=?;`, [shopID]);
};

export const editShopDB = async (
  shopID,
  name,
  description,
  synced,
  deleted,
) => {
  const db = await openDB();

  await db.runAsync(
    `UPDATE shops SET name=?, description=?, deleted=?,synced=? WHERE id=?;`,
    [name, description, deleted, synced, shopID],
  );
};

// Products---------------------------------------------------------------

export const getDBproducts = async (shopID) => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `
    SELECT * FROM products WHERE shop_id=? AND deleted=0 ORDER BY name ASC;
    `,
    [shopID],
  );
  return rows;
};
export const getAllDBproducts = async () => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `
    SELECT * FROM products;
    `,
  );
  return rows;
};

export const getProductDB = async (productId) => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `
    SELECT * FROM products WHERE id=?
    `,
    [productId],
  );
  return rows[0];
};

export const addNewProduct = async (
  name,
  description,
  createdAt,
  bp,
  sp,
  profit,
  stock,
  shopId,
) => {
  const db = await openDB();

  await db.runAsync(
    `
    INSERT INTO products (name,description,createdAt,buying_price,selling_price,profit,stock,shop_id) VALUES (?,?,?,?,?,?,?,?);
    `,
    [name, description, createdAt, bp, sp, profit, stock, shopId],
  );
};
export const addNewProductFromBackend = async (
  name,
  description,
  createdAt,
  bp,
  sp,
  profit,
  stock,
  shopId,
  id,
) => {
  const db = await openDB();

  await db.runAsync(
    `
    INSERT OR REPLACE INTO products (name,description,createdAt,buying_price,selling_price,profit,stock,shop_id,id) VALUES (?,?,?,?,?,?,?,?,?);
    `,
    [name, description, createdAt, bp, sp, profit, stock, shopId, id],
  );
};

export const editProductDB = async (
  name,
  description,
  bp,
  sp,
  profit,
  stock,
  product_id,
  synced,
  deleted,
) => {
  const db = await openDB();

  await db.runAsync(
    `UPDATE products SET name=?, description=?, buying_price=?, selling_price=?, profit=?, stock=?, synced=?,deleted=? WHERE id=?;`,
    [name, description, bp, sp, profit, stock, synced, deleted, product_id],
  );
};

export const softDeleteProductDB = async (product_id) => {
  const db = await openDB();

  const result = await db.runAsync(
    `UPDATE products
     SET deleted = 1, synced = 0
     WHERE id = ?;`,
    [product_id],
  );

  console.log("Rows affected:", result.changes);
};

export const deleteProductDB = async (product_id) => {
  const db = await openDB();
  await db.runAsync(`DELETE FROM products WHERE id=?;`, [product_id]);
};

// Sales----------------------------------------------------------------------------

export const addNewSale = async (
  total,
  profit,
  discount,
  payment_method,
  shop_id,
  createdAt,
  items,
) => {
  const db = await openDB();

  try {
    await db.execAsync("BEGIN TRANSACTION;");

    // insert sale
    const result = await db.runAsync(
      `
    INSERT INTO sales (total,profit,discount,payment_method,shop_id,createdAt) VALUES (?,?,?,?,?,?);
    `,
      [total, profit, discount, payment_method, shop_id, createdAt],
    );
    const saleID = result.lastInsertRowId;

    // insert items
    console.log("cart items", items);
    for (const item of items) {
      await db.runAsync(
        `INSERT INTO saleItems (sale_id,product_id,quantity,createdAt) VALUES (?,?,?,?);`,
        [saleID, item.id, item.quantity, createdAt],
      );
    }

    await db.execAsync("COMMIT;");
    return saleID;
  } catch (error) {
    await db.execAsync("ROLLBACK;");
    throw error;
  }
};

export const addNewSaleFromBackend = async (
  total,
  profit,
  discount,
  payment_method,
  shop_id,
  createdAt,
  items,
  id,
) => {
  const db = await openDB();

  try {
    await db.execAsync("BEGIN TRANSACTION;");

    // insert sale
    const result = await db.runAsync(
      `
    INSERT OR REPLACE INTO sales (total,profit,discount,payment_method,shop_id,createdAt,id) VALUES (?,?,?,?,?,?,?);
    `,
      [total, profit, discount, payment_method, shop_id, createdAt, id],
    );
    const saleID = result.lastInsertRowId;

    // insert items
    console.log("backend items", items);
    for (const item of items) {
      await db.runAsync(
        `INSERT OR REPLACE INTO saleItems (sale_id,product_id,quantity,createdAt) VALUES (?,?,?,?);`,
        [id, item.productId, item.quantity, createdAt],
      );
    }

    await db.execAsync("COMMIT;");
    return saleID;
  } catch (error) {
    await db.execAsync("ROLLBACK;");
    throw error;
  }
};

export const editSaleStatusDB = async (saleID, deleted, synced) => {
  const db = await openDB();

  await db.runAsync(`UPDATE sales SET deleted=?,synced=? WHERE id=?`, [
    deleted,
    synced,
    saleID,
  ]);
};

export const GetAllDBSales = async () => {
  const db = await openDB();
  const rows = await db.getAllAsync(`SELECT * FROM sales ORDER BY id DESC;`);
  return rows;
};

export const GetDBSale = async (saleId) => {
  const db = await openDB();
  const rows = await db.getAllAsync(`SELECT * FROM sales WHERE id=?;`, [
    saleId,
  ]);
  return rows[0];
};

export const GetValidSales = async () => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `SELECT * FROM sales WHERE deleted=0 ORDER BY id DESC;`,
  );
  return rows;
};

export const GetValidShopSales = async (id) => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `
    SELECT * FROM sales WHERE deleted=0 AND shop_id=? ORDER BY id DESC;
    `,
    [id],
  );
  return rows;
};

export const deleteSale = async (saleID) => {
  const db = await openDB();

  db.runAsync(
    `
    DELETE FROM sales WHERE id=?;
    `,
    [saleID],
  );

  console.log("completely deleted sale");
};
export const SoftdeleteSale = async (saleID) => {
  const db = await openDB();

  db.runAsync(
    `
    UPDATE sales SET deleted=1, synced=0 WHERE id=?;
    `,
    [saleID],
  );
};

// sale Items--------------------------------------------------------

export const getSaleItems = async (saleId) => {
  const db = await openDB();
  const rows = await db.getAllAsync(
    `
    SELECT * FROM saleItems WHERE sale_id=?
    `,
    [saleId],
  );

  // console.log("rows ", rows); // expecting 1 row

  let items = [];

  for (const item of rows) {
    const n = await db.getAllAsync(`SELECT name FROM products WHERE id=?`, [
      item.product_id,
    ]);

    const p = await db.getAllAsync(
      `SELECT selling_price FROM products WHERE id=?`,
      [item.product_id],
    );

    // console.log("name", n);
    // console.log("price", p);

    const saleItem = {
      id: item.id,
      name: n[0].name,
      quantity: item.quantity,
      price: p[0].selling_price * item.quantity,
    };
    items = [...items, saleItem];
  }

  // console.log("needed items ", items);

  const result = {
    f: items,
    b: rows,
  };

  return result;
};

export const FlushDB = async () => {
  const db = await openDB();

  await db.execAsync(`


    PRAGMA foreign_keys = OFF;


    CREATE TABLE IF NOT EXISTS shops (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );

        CREATE TABLE IF NOT EXISTS products(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            buying_price REAL NOT NULL,
            selling_price REAL NOT NULL,
            profit REAL NOT NULL,
            stock INTEGER,
            shop_id INTEGER REFERENCES shops(id) ON DELETE CASCADE,
            description TEXT,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );

        CREATE TABLE IF NOT EXISTS sales(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            profit REAL NOT NULL,
            discount REAL,
            payment_method TEXT NOT NULL,
            total REAL NOT NULL,
            shop_id INTEGER REFERENCES shops(id) ON DELETE CASCADE,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT

        );

        CREATE TABLE IF NOT EXISTS saleItems(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            quantity INTEGER NOT NULL,
            sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
            product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
            deleted INTEGER DEFAULT 0,
            synced INTEGER DEFAULT 0,
            createdAt TEXT
        );



    DELETE FROM shops;
    DELETE FROM products;
    DELETE FROM sales;
    DELETE FROM saleItems;
    DELETE FROM sqlite_sequence;


    PRAGMA foreign_keys = ON;
`);
};

export const showTables = async () => {
  const db = await openDB();

  const tables = await db.getAllAsync(`
    SELECT name FROM sqlite_master WHERE type='table';
  `);

  console.log(tables);
};
