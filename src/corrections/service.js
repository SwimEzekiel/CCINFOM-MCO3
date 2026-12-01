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
    SELECT
      corrections.issue,
      corrections.act_no AS correction_no,
      DATE_FORMAT(corrections.due_date, '%b %e, %Y') AS due_date,
      DATE_FORMAT(corrections.done_dt, '%b %e, %Y') AS completed_date,
      DATE_FORMAT(corrections.close_dt, '%b %e, %Y') AS closed_date,
      corrections.response,
      ref_severity.name AS severity,
      ref_state.name AS status,

      inspections.insp_no AS inspection_no,
      projects.proj_no AS project_no,
      projects.projname AS project_name,
      contracts.con_no AS contract_no

    FROM corrections
    JOIN ref_severity ON corrections.severity = ref_severity.severity_code
    JOIN ref_state ON corrections.actstat = ref_state.state_code

    LEFT JOIN verify_insp ON corrections.act_no = verify_insp.act_no
    LEFT JOIN inspections ON verify_insp.insp_no = inspections.insp_no
    LEFT JOIN contracts ON inspections.con_no = contracts.con_no
    LEFT JOIN projects ON contracts.proj_no = projects.proj_no

    ${where}
    ORDER BY corrections.due_date DESC, corrections.act_no ASC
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
    issue, due_date, done_dt,
    close_dt, response, severity, actstat
  } = body;

  for (let attempt = 0; attempt < 3; attempt++) {
    const [[{ last }]] = await pool.query(`
      SELECT MAX(CAST(SUBSTRING_INDEX(act_no, '-', -1) AS UNSIGNED)) AS last
      FROM corrections
      WHERE act_no LIKE ?
    `, ['ACT-%']);

    const act_no = `ACT-${String((last ?? 0) + 1).padStart(3, '0')}`;

    try {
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

      return { ...result, act_no };
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
    }
  }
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
