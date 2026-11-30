import { correctionFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllCorrections(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(correctionFilters)) {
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
    FROM corrections
    ${where}
    ORDER BY due_date DESC, act_no ASC
  `, values);

  return rows;
}

export async function getCorrection(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM corrections
     WHERE act_no = ?`, [id]
  );
  return rows[0];
}

export async function insertCorrection(body) {
  const {
    act_no, issue, due_date, done_dt,
    close_dt, response, severity, actstat
  } = body;

  const [result] = await pool.query(`
    INSERT INTO corrections (
      act_no, issue, due_date, done_dt,
      close_dt, response, severity, actstat
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    act_no, issue, due_date, done_dt ?? null,
    close_dt ?? null, response ?? null, severity, actstat
  ]);

  return result;
}

export async function updateCorrection(id, body) {
  const {
    issue, due_date, done_dt,
    close_dt, response, severity, actstat
  } = body;

  const [result] = await pool.query(`
    UPDATE corrections
    SET
      issue = ?,
      due_date = ?,
      done_dt = ?,
      close_dt = ?,
      response = ?,
      severity = ?,
      actstat = ?
    WHERE act_no = ?
  `, [
    issue, due_date, done_dt ?? null,
    close_dt ?? null, response ?? null, severity, actstat,
    id
  ]);

  return result;
}

export async function deleteCorrection(id) {
  const [result] = await pool.query(
    'DELETE FROM corrections WHERE act_no = ?',
    [id]
  );

  return result.affectedRows;
}
