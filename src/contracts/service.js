import { contractFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllContracts(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(contractFilters)) {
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
    FROM contracts
    ${where}
    ORDER BY awarddt DESC, con_no ASC
  `, values);

  return rows;
}

export async function getContract(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM contracts
     WHERE con_no = ?`, [id]
  );
  return rows[0];
}

export async function insertContract(body) {
  const {
    con_no, proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact,
    siteeng, constat
  } = body;

  const [result] = await pool.query(`
    INSERT INTO contracts (
      con_no, proj_no, cont_no,
      awarddt, startdt, endplan, amount, endact,
      siteeng, constat
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    con_no, proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact ?? null,
    siteeng, constat
  ]);

  return result;
}

export async function updateContract(id, body) {
  const {
    proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact,
    siteeng, constat
  } = body;

  const [result] = await pool.query(`
    UPDATE contracts
    SET
      proj_no = ?,
      cont_no = ?,
      awarddt = ?,
      startdt = ?,
      endplan = ?,
      amount = ?,
      endact = ?,
      siteeng = ?,
      constat = ?
    WHERE con_no = ?
  `, [
    proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact ?? null,
    siteeng, constat,
    id
  ]);

  return result;
}

export async function deleteContract(id) {
  const [result] = await pool.query(
    'DELETE FROM contracts WHERE con_no = ?',
    [id]
  );

  return result.affectedRows;
}
