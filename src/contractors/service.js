import { contractorFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllContractors(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(contractorFilters)) {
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

  //change the SELECT statement
  const [rows] = await pool.query(`
    SELECT *
    FROM contractors
    ${where}
    ORDER BY contname DESC, regdate DESC, cont_no ASC
  `, values);

  return rows;
}

export async function getContractor(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM contractors
     WHERE cont_no = ?`, [id]
  );
  return rows[0];
}

export async function insertContractor(body) {
  const {
    cont_no, contname, regref, address,
    contact, phone, regdate, muncode
  } = body;

  const [result] = await pool.query(`
    INSERT INTO contractors (
      cont_no, contname, regref, address,
      contact, phone, regdate, muncode
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    cont_no, contname, regref ?? null, address,
    contact, phone ?? null, regdate, muncode
  ]);

  return result;
}

export async function updateContractor(id, body) {
  const {
    contname, regref, address,
    contact, phone, regdate, muncode
  } = body;

  const [result] = await pool.query(`
    UPDATE contractors
    SET
      contname = ?,
      regref = ?,
      address = ?,
      contact = ?,
      phone = ?,
      regdate = ?,
      muncode = ?
    WHERE cont_no = ?
  `, [
    contname, regref ?? null, address,
    contact, phone ?? null, regdate, muncode,
    id
  ]);

  return result;
}

export async function deleteContractor(id) {
  const [result] = await pool.query(
    'DELETE FROM contractors WHERE cont_no = ?',
    [id]
  );

  return result.affectedRows;
}
