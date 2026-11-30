import { inspectionFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllInspections(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(inspectionFilters)) {
    if (query[param] == null || query[param] === '')
      continue;

    conditions.push(`${column} ${operator} ?`);

    values.push(
      operator === 'LIKE' ? `%${query[param]}%` : query[param]
    );
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const [rows] = await pool.query(`
    SELECT *
    FROM inspections
    ${where}
    ORDER BY inspdate DESC, insp_no ASC
  `, values);

  return rows;
}

export async function getInspection(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM inspections
     WHERE insp_no = ?`, [id]
  );
  return rows[0];
}

export async function insertInspection(body) {
  const {
    insp_no, con_no, inspdate, insptype,
    insp_by, findings, verpct
  } = body;

  const [result] = await pool.query(`
    INSERT INTO inspections (
      insp_no, con_no, inspdate, insptype,
      insp_by, findings, verpct
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    insp_no, con_no, inspdate, insptype,
    insp_by, findings, verpct ?? null
  ]);

  return result;
}

export async function updateInspection(id, body) {
  const {
    con_no, inspdate, insptype,
    insp_by, findings, verpct
  } = body;

  const [result] = await pool.query(`
    UPDATE inspections
    SET
      con_no = ?,
      inspdate = ?,
      insptype = ?,
      insp_by = ?,
      findings = ?,
      verpct = ?
    WHERE insp_no = ?
  `, [
    con_no, inspdate, insptype,
    insp_by, findings, verpct ?? null,
    id
  ]);

  return result;
}

export async function deleteInspection(id) {
  const [result] = await pool.query(
    'DELETE FROM inspections WHERE insp_no = ?',
    [id]
  );

  return result.affectedRows;
}
