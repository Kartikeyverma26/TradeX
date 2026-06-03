import pool from '../config/database.js';

const SELECT_FIELDS = `
  id,
  name,
  category,
  price,
  quantity,
  destination_country AS destinationCountry
`;

function mapRow(row) {
  if (!row) return null;
  return {
    ...row,
    price: row.price != null ? Number(row.price) : null,
    quantity: row.quantity != null ? Number(row.quantity) : null,
  };
}

export async function findAll() {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM products ORDER BY id ASC`);
  return rows.map(mapRow);
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM products WHERE id = ?`, [id]);
  return mapRow(rows[0]);
}

export async function findPage(offset, size, sortColumn, sortDirection) {
  const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM products');
  const total = Number(countRows[0].total);
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM products ORDER BY ${sortColumn} ${sortDirection} LIMIT ? OFFSET ?`,
    [size, offset]
  );
  return { rows: rows.map(mapRow), total };
}

export async function searchByName(name, offset, size) {
  const pattern = `%${name}%`;
  const [countRows] = await pool.query(
    'SELECT COUNT(*) AS total FROM products WHERE LOWER(name) LIKE LOWER(?)',
    [pattern]
  );
  const total = Number(countRows[0].total);
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM products WHERE LOWER(name) LIKE LOWER(?) ORDER BY id ASC LIMIT ? OFFSET ?`,
    [pattern, size, offset]
  );
  return { rows: rows.map(mapRow), total };
}

export async function insert(product) {
  const [result] = await pool.query(
    `INSERT INTO products (name, category, price, quantity, destination_country)
     VALUES (?, ?, ?, ?, ?)`,
    [
      product.name,
      product.category,
      product.price,
      product.quantity,
      product.destinationCountry,
    ]
  );
  return findById(result.insertId);
}

export async function update(id, product) {
  const [result] = await pool.query(
    `UPDATE products SET name = ?, category = ?, price = ?, quantity = ?, destination_country = ?
     WHERE id = ?`,
    [
      product.name,
      product.category,
      product.price,
      product.quantity,
      product.destinationCountry,
      id,
    ]
  );
  return result.affectedRows;
}

export async function remove(id) {
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM products');
  return Number(rows[0].total);
}

export async function sumQuantity() {
  const [rows] = await pool.query(
    'SELECT COALESCE(SUM(quantity), 0) AS total FROM products'
  );
  return Number(rows[0].total);
}

export async function averagePrice() {
  const [rows] = await pool.query('SELECT COALESCE(AVG(price), 0) AS avg FROM products');
  return Number(rows[0].avg);
}

export async function countDistinctCategories() {
  const [rows] = await pool.query(
    'SELECT COUNT(DISTINCT category) AS total FROM products'
  );
  return Number(rows[0].total);
}
