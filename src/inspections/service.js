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
    SELECT
      projects.projname AS project_name,
      inspections.insp_no AS inspection_no,
      inspections.con_no AS contract_no,
      projects.proj_no AS project_no,
      contractors.contname AS contractor,
      DATE_FORMAT(inspections.inspdate, '%b %e, %Y') AS inspection_date,
      inspections.insptype AS inspection_type,
      inspections.insp_by AS inspector,
      inspections.findings,
      CONCAT(FORMAT(inspections.verpct, 2), '%') AS verified_progress,

      ref_weather.name AS weather,
      routine_insp.access AS site_access,

      corrections.act_no AS correction_no,
      ref_verdict.name AS verdict,
      verify_insp.evidref AS evidence_reference

    FROM inspections
    JOIN contracts ON inspections.con_no = contracts.con_no
    JOIN projects ON contracts.proj_no = projects.proj_no
    JOIN contractors ON contracts.cont_no = contractors.cont_no

    LEFT JOIN routine_insp ON inspections.insp_no = routine_insp.insp_no
    LEFT JOIN ref_weather ON routine_insp.weather = ref_weather.weather_code

    LEFT JOIN verify_insp ON inspections.insp_no = verify_insp.insp_no
    LEFT JOIN corrections ON verify_insp.act_no = corrections.act_no
    LEFT JOIN ref_verdict ON verify_insp.verdict = ref_verdict.verdict_code

    ${where}
    ORDER BY inspections.inspdate DESC, inspections.insp_no ASC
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
    con_no, inspdate, insptype,
    insp_by, findings, verpct
  } = body;

  for (let attempt = 0; attempt < 3; attempt++) {
    const [[{ last }]] = await pool.query(`
      SELECT MAX(CAST(SUBSTRING_INDEX(insp_no, '-', -1) AS UNSIGNED)) AS last
      FROM inspections
      WHERE insp_no LIKE ?
    `, ['INSP-%']);

    const insp_no = `INSP-${String((last ?? 0) + 1).padStart(3, '0')}`;

    try {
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

      return { ...result, insp_no };
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
    }
  }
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
