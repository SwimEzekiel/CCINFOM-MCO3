import { progressFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllProgress(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(progressFilters)) {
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
      progress.con_no AS contract_no,
      projects.proj_no AS project_no,
      projects.projname AS project_name,
      contractors.contname AS contractor,
      progress.rpt_no AS report_no,
      DATE_FORMAT(progress.periodfr, '%b %e, %Y') AS period_from,
      DATE_FORMAT(progress.periodto, '%b %e, %Y') AS period_to,
      DATE_FORMAT(progress.submitdt, '%b %e, %Y') AS submitted,
      CONCAT(FORMAT(progress.planpct, 2), '%') AS planned,
      CONCAT(FORMAT(progress.actpct, 2), '%') AS actual,
      progress.remarks
    FROM progress
    JOIN contracts ON progress.con_no = contracts.con_no
    JOIN projects ON contracts.proj_no = projects.proj_no
    JOIN contractors ON contracts.cont_no = contractors.cont_no
    ${where}
    ORDER BY progress.con_no ASC, progress.periodto DESC, progress.rpt_no ASC
  `, values);

  return rows;
}

// composite primary key: (con_no, rpt_no)
export async function getProgress(con_no, rpt_no) {
  const [rows] = await pool.query(
    `SELECT *
     FROM progress
     WHERE con_no = ? AND rpt_no = ?`, [con_no, rpt_no]
  );
  return rows[0];
}

export async function insertProgress(body) {
  const {
    con_no, rpt_no, periodfr, periodto,
    submitdt, planpct, actpct, remarks
  } = body;

  const [result] = await pool.query(`
    INSERT INTO progress (
      con_no, rpt_no, periodfr, periodto,
      submitdt, planpct, actpct, remarks
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    con_no, rpt_no, periodfr, periodto,
    submitdt, planpct, actpct, remarks ?? null
  ]);

  return result;
}

export async function updateProgress(con_no, rpt_no, body) {
  const {
    periodfr, periodto, submitdt,
    planpct, actpct, remarks
  } = body;

  const [result] = await pool.query(`
    UPDATE progress
    SET
      periodfr = ?,
      periodto = ?,
      submitdt = ?,
      planpct = ?,
      actpct = ?,
      remarks = ?
    WHERE con_no = ? AND rpt_no = ?
  `, [
    periodfr, periodto, submitdt,
    planpct, actpct, remarks ?? null,
    con_no, rpt_no
  ]);

  return result;
}

export async function deleteProgress(con_no, rpt_no) {
  const [result] = await pool.query(
    'DELETE FROM progress WHERE con_no = ? AND rpt_no = ?',
    [con_no, rpt_no]
  );

  return result.affectedRows;
}
