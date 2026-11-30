import { routineInspFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllRoutineInsp(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(routineInspFilters)) {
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
    FROM routine_insp
    ${where}
    ORDER BY insp_no ASC
  `, values);

  return rows;
}

export async function getRoutineInsp(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM routine_insp
     WHERE insp_no = ?`, [id]
  );
  return rows[0];
}

export async function insertRoutineInsp(body) {
  const { insp_no, weather, access } = body;

  const [result] = await pool.query(`
    INSERT INTO routine_insp (insp_no, weather, access)
    VALUES (?, ?, ?)
  `, [insp_no, weather, access]);

  return result;
}

export async function updateRoutineInsp(id, body) {
  const { weather, access } = body;

  const [result] = await pool.query(`
    UPDATE routine_insp
    SET
      weather = ?,
      access = ?
    WHERE insp_no = ?
  `, [weather, access, id]);

  return result;
}

export async function deleteRoutineInsp(id) {
  const [result] = await pool.query(
    'DELETE FROM routine_insp WHERE insp_no = ?',
    [id]
  );

  return result.affectedRows;
}
