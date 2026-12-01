import { inspectionFilters } from '../config/filters.js';
import { pool } from '../db.js';
import { validateInspectionPayload } from './validator.js';

function domainError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function assertRelationalRules(conn, data, currentInspNo = null) {
  const [[contract]] = await conn.query(
    'SELECT con_no FROM contracts WHERE con_no = ?',
    [data.con_no]
  );
  if (!contract) {
    throw domainError(400, `Contract ${data.con_no} does not exist.`);
  }

  if (data.insptype === 'Verification') {
    const [[actionRow]] = await conn.query(
      `SELECT c.act_no, c.insp_no AS origin_insp_no,
              i.con_no AS origin_con_no, i.insptype AS origin_insptype,
              DATE_FORMAT(i.inspdate, '%Y-%m-%d') AS origin_inspdate
       FROM corrections c
       JOIN inspections i ON c.insp_no = i.insp_no
       WHERE c.act_no = ?`,
      [data.act_no]
    );

    if (!actionRow) {
      throw domainError(400, `Corrective action ${data.act_no} does not exist.`);
    }
    if (actionRow.origin_insptype !== 'Routine') {
      throw domainError(400, `Action ${data.act_no} must originate from a Routine inspection.`);
    }
    if (actionRow.origin_con_no !== data.con_no) {
      throw domainError(
        400,
        `Verification contract (${data.con_no}) must match originating routine inspection contract (${actionRow.origin_con_no}).`
      );
    }
    if (data.inspdate < actionRow.origin_inspdate) {
      throw domainError(
        400,
        `Verification date (${data.inspdate}) cannot be earlier than originating routine inspection date (${actionRow.origin_inspdate}).`
      );
    }
    if (currentInspNo && actionRow.origin_insp_no === currentInspNo) {
      throw domainError(400, 'An inspection cannot verify an action that originated from itself.');
    }
  }
}

export async function getAllInspections(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(inspectionFilters)) {
    if (query[param] == null || query[param] === '') continue;

    conditions.push(`${column} ${operator} ?`);
    values.push(operator === 'LIKE' ? `%${query[param]}%` : query[param]);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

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
    `SELECT i.*,
            r.weather, r.access,
            v.act_no, v.verdict, v.evidref
     FROM inspections i
     LEFT JOIN routine_insp r ON i.insp_no = r.insp_no
     LEFT JOIN verify_insp v ON i.insp_no = v.insp_no
     WHERE i.insp_no = ?`,
    [id]
  );
  return rows[0];
}

export async function insertInspection(body) {
  const data = validateInspectionPayload(body);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();
    await assertRelationalRules(conn, data);

    let insp_no;
    for (let attempt = 0; attempt < 3; attempt++) {
      const [[{ last }]] = await conn.query(`
        SELECT MAX(CAST(SUBSTRING_INDEX(insp_no, '-', -1) AS UNSIGNED)) AS last
        FROM inspections
        WHERE insp_no LIKE ?
      `, ['INSP-%']);

      insp_no = `INSP-${String((last ?? 0) + 1).padStart(3, '0')}`;

      try {
        await conn.query(`
          INSERT INTO inspections (
            insp_no, con_no, inspdate, insptype,
            insp_by, findings, verpct
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
          insp_no, data.con_no, data.inspdate, data.insptype,
          data.insp_by, data.findings, data.verpct
        ]);
        break;
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
      }
    }

    if (data.insptype === 'Routine') {
      await conn.query(`
        INSERT INTO routine_insp (insp_no, weather, access)
        VALUES (?, ?, ?)
      `, [insp_no, data.weather, data.access]);
    } else {
      await conn.query(`
        INSERT INTO verify_insp (insp_no, act_no, evidref, verdict)
        VALUES (?, ?, ?, ?)
      `, [insp_no, data.act_no, data.evidref, data.verdict]);
    }

    await conn.commit();
    return { insp_no, ...data };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function updateInspection(id, body) {
  const data = validateInspectionPayload(body);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [[existing]] = await conn.query(
      'SELECT insp_no, insptype FROM inspections WHERE insp_no = ?',
      [id]
    );
    if (!existing) {
      throw domainError(404, 'Inspection not found');
    }

    // Prevent switching an existing inspection's kind if dependent records exist
    if (existing.insptype !== data.insptype) {
      const [[{ childCount }]] = await conn.query(
        'SELECT COUNT(*) AS childCount FROM corrections WHERE insp_no = ?',
        [id]
      );
      if (childCount > 0) {
        throw domainError(
          409,
          'Cannot change inspection type because corrective actions reference this inspection.'
        );
      }
    }

    await assertRelationalRules(conn, data, id);

    await conn.query(`
      UPDATE inspections
      SET con_no = ?, inspdate = ?, insptype = ?,
          insp_by = ?, findings = ?, verpct = ?
      WHERE insp_no = ?
    `, [
      data.con_no, data.inspdate, data.insptype,
      data.insp_by, data.findings, data.verpct,
      id
    ]);

    if (data.insptype === 'Routine') {
      await conn.query('DELETE FROM verify_insp WHERE insp_no = ?', [id]);
      await conn.query(`
        INSERT INTO routine_insp (insp_no, weather, access)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE weather = VALUES(weather), access = VALUES(access)
      `, [id, data.weather, data.access]);
    } else {
      await conn.query('DELETE FROM routine_insp WHERE insp_no = ?', [id]);
      await conn.query(`
        INSERT INTO verify_insp (insp_no, act_no, evidref, verdict)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE act_no = VALUES(act_no), evidref = VALUES(evidref), verdict = VALUES(verdict)
      `, [id, data.act_no, data.evidref, data.verdict]);
    }

    await conn.commit();
    return { insp_no: id, ...data };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function deleteInspection(id) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [[existing]] = await conn.query(
      'SELECT insp_no FROM inspections WHERE insp_no = ?',
      [id]
    );
    if (!existing) {
      await conn.rollback();
      return null;
    }

    const [[{ actionCount }]] = await conn.query(
      'SELECT COUNT(*) AS actionCount FROM corrections WHERE insp_no = ?',
      [id]
    );
    if (actionCount > 0) {
      throw domainError(
        409,
        'Cannot delete inspection because corrective actions originated from it.'
      );
    }

    await conn.query('DELETE FROM routine_insp WHERE insp_no = ?', [id]);
    await conn.query('DELETE FROM verify_insp WHERE insp_no = ?', [id]);
    const [result] = await conn.query('DELETE FROM inspections WHERE insp_no = ?', [id]);

    await conn.commit();
    return result.affectedRows;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}