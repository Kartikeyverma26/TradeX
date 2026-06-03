import pool from '../config/database.js';

const SELECT_FIELDS = `
  id,
  product_id AS productId,
  client_id AS clientId,
  shipment_date AS shipmentDate,
  status
`;

function mapRow(row) {
  if (!row) return null;
  if (row.shipmentDate instanceof Date) {
    row.shipmentDate = row.shipmentDate.toISOString().slice(0, 10);
  }
  return {
    ...row,
    productId: Number(row.productId),
    clientId: Number(row.clientId),
  };
}

export async function findAll() {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM shipments ORDER BY id ASC`);
  return rows.map(mapRow);
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT ${SELECT_FIELDS} FROM shipments WHERE id = ?`, [id]);
  return mapRow(rows[0]);
}

export async function findPage(offset, size, sortColumn, sortDirection) {
  const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM shipments');
  const total = Number(countRows[0].total);
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM shipments ORDER BY ${sortColumn} ${sortDirection} LIMIT ? OFFSET ?`,
    [size, offset]
  );
  return { rows: rows.map(mapRow), total };
}

export async function insert(shipment) {
  const [result] = await pool.query(
    `INSERT INTO shipments (product_id, client_id, shipment_date, status) VALUES (?, ?, ?, ?)`,
    [shipment.productId, shipment.clientId, shipment.shipmentDate, shipment.status]
  );
  return findById(result.insertId);
}

export async function update(id, shipment) {
  const [result] = await pool.query(
    `UPDATE shipments SET product_id = ?, client_id = ?, shipment_date = ?, status = ? WHERE id = ?`,
    [shipment.productId, shipment.clientId, shipment.shipmentDate, shipment.status, id]
  );
  return result.affectedRows;
}

export async function remove(id) {
  const [result] = await pool.query('DELETE FROM shipments WHERE id = ?', [id]);
  return result.affectedRows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM shipments');
  return Number(rows[0].total);
}

export async function countByStatus(status) {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS total FROM shipments WHERE status = ?',
    [status]
  );
  return Number(rows[0].total);
}
