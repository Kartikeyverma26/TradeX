import pool from '../config/database.js';

const SELECT_FIELDS = `
  id,
  name,
  company_name AS companyName,
  email,
  country
`;

export async function findAll() {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM clients ORDER BY id ASC`);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM clients WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function insert(client) {
  const [result] = await pool.query(
    `INSERT INTO clients (name, company_name, email, country) VALUES (?, ?, ?, ?)`,
    [client.name, client.companyName, client.email, client.country]
  );
  return findById(result.insertId);
}

export async function update(id, client) {
  const [result] = await pool.query(
    `UPDATE clients SET name = ?, company_name = ?, email = ?, country = ? WHERE id = ?`,
    [client.name, client.companyName, client.email, client.country, id]
  );
  return result.affectedRows;
}

export async function remove(id) {
  const [result] = await pool.query('DELETE FROM clients WHERE id = ?', [id]);
  return result.affectedRows;
}
