import { correctionFilters } from '../config/filters.js';
import { pool } from '../db.js';
import { validateCorrectionBusinessRules } from './validator.js';

async function assertSatisfactoryVerificationForClosure(actNo, doneDt, closeDt) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM verify_insp v
     JOIN inspections i
       ON i.insp_no = v.insp_no
     WHERE v.act_no = ?
       AND v.verdict = 'SA'
       AND i.inspdate = ?
       AND i.inspdate > ?
     LIMIT 1`,
    [actNo, closeDt, doneDt]
  );

  if (rows.length === 0) {
    const err = new Error(
      'Cannot mark correction as Closed without a Satisfactory (SA) verification inspection dated on close_dt and after done_dt.'
    );
    err.statusCode = 400;
    throw err;
  }
}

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
      cor.issue,
      cor.act_no,
      DATE_FORMAT(cor.due_date, '%b %e, %Y') AS due_date,
      DATE_FORMAT(cor.done_dt, '%b %e, %Y') AS completed_date,
      DATE_FORMAT(cor.close_dt, '%b %e, %Y') AS closed_date,
      cor.response,
      rs.name AS severity,
      rst.name AS status,

      i.insp_no AS inspection_no,
      pr.proj_no AS project_no,
      pr.projname AS project_name,
      con.con_no AS contract_no

    FROM corrections cor

    JOIN ref_severity rs
      ON cor.severity = rs.severity_code

    JOIN ref_state rst
      ON cor.actstat = rst.state_code

    LEFT JOIN routine_insp ri
      ON cor.act_no = ri.act_no

    LEFT JOIN inspections i
      ON i.insp_no = ri.insp_no

    LEFT JOIN contracts con
      ON i.con_no = con.con_no

    LEFT JOIN projects pr
      ON con.proj_no = pr.proj_no

    ${where}

    ORDER BY cor.due_date DESC, cor.act_no ASC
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
  validateCorrectionBusinessRules(body);

  const {
    insp_no, issue, due_date, done_dt,
    close_dt, response, severity, actstat
  } = body;

  for (let attempt = 0; attempt < 3; attempt++) {
    const [[{ last }]] = await pool.query(`
      SELECT MAX(CAST(SUBSTRING_INDEX(act_no, '-', -1) AS UNSIGNED)) AS last
      FROM corrections
      WHERE act_no LIKE ?
    `, ['ACT-%']);

    const act_no = `ACT-${String((last ?? 0) + 1).padStart(3, '0')}`;

    if (actstat === 'CL') {
      await assertSatisfactoryVerificationForClosure(act_no, done_dt, close_dt);
    }

    try {
      const [result] = await pool.query(`
        INSERT INTO corrections (
          act_no, insp_no, issue, due_date, done_dt,
          close_dt, response, severity, actstat
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        act_no, insp_no ?? null, issue, due_date, done_dt ?? null,
        close_dt ?? null, response ?? null, severity, actstat
      ]);

      return { ...result, act_no };
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
    }
  }
}

export async function updateCorrection(id, body) {
  validateCorrectionBusinessRules(body);

  const {
    insp_no, issue, due_date, done_dt,
    close_dt, response, severity, actstat
  } = body;

  if (actstat === 'CL') {
    await assertSatisfactoryVerificationForClosure(id, done_dt, close_dt);
  }

  const [result] = await pool.query(`
    UPDATE corrections
    SET
      insp_no = COALESCE(?, insp_no),
      issue = ?,
      due_date = ?,
      done_dt = ?,
      close_dt = ?,
      response = ?,
      severity = ?,
      actstat = ?
    WHERE act_no = ?
  `, [
    insp_no ?? null, issue, due_date, done_dt ?? null,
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
