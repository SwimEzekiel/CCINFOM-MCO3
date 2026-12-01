import { pool } from '../db.js';

// wow put queries here

export async function getWhatever() {
	return await pool.query("SELECT * FROM employee");
}

// temp queries
export async function getAllProjects() {
	return await pool.query("SELECT * FROM projects");
}

export async function getProject(id) {
  // INGATAN SQL QUERIES PARA DI VULNERABLE TO SQL INJECTIONS!!!! NOTE TO SELF TO
  return await pool.query(`SELECT * FROM projects WHERE id = ?`, [id])
}

export async function insertProject(name) {
  return await pool
    .query(`INSERT INTO projects (name)
            VALUES (?)`, [name])
}

// getting all contracts
export async function getContracts() {
  const [rows] = await pool.query(`
    SELECT con_no, proj_no, cont_no, constat, siteeng
    FROM contracts
    ORDER BY con_no ASC`)
  return rows
}

// adds new inspection records to not just inspections table,
// but also either routine_insp or verify_insp
export async function addVisit(visit) {
  const {
    insp_no,
    con_no,
    inspdate,
    insptype,
    insp_by,
    findings,
    verpct = null,
    routine,
    verification,
  } = visit

  if (insptype === 'Routine' && (!routine?.weather || !routine?.access)) {
    throw new Error('Routine inspection requires weather and access')
  }

  if (insptype === 'Verification' && 
    (!verification?.act_no || !verification?.evidref || !verification?.verdict)) {
      throw new Error('Verification inspection requires act_no, evid_ref, and verdict')
    }
  
  // connects to run queries
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()

    await connection.query(`
      INSERT INTO inspections
      (insp_no, con_no, inspdate, insptype, insp_by, findings, verpct)
      VALUES (?, ?, ?, ?, ?, ?, ?)`, 
      [insp_no, con_no, inspdate, insptype, insp_by, findings, verpct])
    
    if (insptype === 'Routine') {
      await connection.query(`
        INSERT INTO routine_insp
        (insp_no, weather, access)
        VALUES (?, ?, ?)`, 
        [insp_no, routine.weather, routine.access]
      )
    } else {
      await connection.query(`
        INSERT INTO verify_insp (insp_no, act_no, evidref, verdict)
        VALUES (?, ?, ?, ?)`, 
        [insp_no, verification.act_no, verification.evidref, verification.verdict]
      )
    }

    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

// gets all records from inspections, but limited to 10 rows
export async function getInspections() {
  return await pool.query(`SELECT * FROM inspections LIMIT 10`)
}

// updates a routine_insp record
export async function updateRoutine(insp_no, {weather, access}) {
  const [rows] = await pool.query(`
    SELECT i.insp_no
    FROM inspections i
    JOIN routine_insp r ON r.insp_no = i.insp_no
    WHERE i.insp_no = ? AND i.insptype = 'Routine'`, 
    [insp_no]
  )

  if (rows.length == 0) {
    return null
  }

  const fields = []
  const params = []

  if (weather !== undefined) {
    fields.push('weather = ?')
    params.push(weather)
  }
  if (access !== undefined) {
    fields.push('access = ?')
    params.push(access)
  }

  if (fields.length === 0) {
    throw new Error('No routine inspection fields to update')
  }

  params.push(insp_no)

  const [result] = await pool.query(`
    UPDATE routine_insp 
    SET ${fields.join(', ')}
    WHERE insp_no = ?`, params)

  return {insp_no, affectedRows: result.affectedRows}
}

// updates a record from verify_insp
export async function updateVerify(insp_no, {act_no, evidref, verdict}) {
  const [rows] = await pool.query(`
    SELECT i.insp_no
    FROM inspections i
    JOIN verify_insp v ON v.insp_no = i.insp_no
    WHERE i.insp_no = ? AND i.insptype = 'Verification'`, 
    [insp_no]
  )

  if (rows.length === 0) {
    return null
  }

  const fields = []
  const params = []

  if (act_no !== undefined) {
    fields.push('act_no = ?')
    params.push(act_no)
  }
  if (evidref !== undefined) {
    fields.push('evidref = ?')
    params.push(evidref)
  }
  if (verdict !== undefined) {
    fields.push('verdict = ?')
    params.push(verdict)
  }

  if (fields.length === 0) {
    throw new Error('No verification inspection fields to update')
  }

  params.push(insp_no)

  const [result] = await pool.query(`
    UPDATE verify_insp
    SET ${fields.join(', ')}
    WHERE insp_no = ?`, params)

  return {insp_no, affectedRows: result.affectedRows}
}

// deletes an inspection record
export async function deleteVisit(insp_no) {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [visitRows] = await connection.query(`
      SELECT insp_no, insptype
      FROM inspections
      WHERE insp_no = ?`, [insp_no])

    if (visitRows.length === 0) {
      await connection.rollback()
      return null
    }

    const {insptype} = visitRows[0]

    const [verifyRefs] = await connection.query(`
      SELECT insp_no
      FROM verify_insp
      WHERE insp_no = ?`, [insp_no])

    const [corrRefs] = await connection.query(`
      SELECT act_no 
      FROM corrections 
      WHERE insp_no = ?`, [insp_no])

    if (corrRefs.length > 0) {
      throw new Error('Cannot delete visit: corrective actions depend on it')
    }

    if (insptype === 'Routine') {
      await connection.query(`
        DELETE FROM routine_insp
        WHERE insp_no = ?`, [insp_no])
    } else if (insptype === 'Verification') {
      await connection.query(`
        DELETE FROM verify_insp
        WHERE insp_no = ?`, [insp_no])
    }

    const [delInsp] = await connection.query(`
      DELETE FROM inspections
      WHERE insp_no = ?`, [insp_no])
    
    if (delInsp.affectedRows === 0) {
      await connection.rollback()
      return null
    }

    await connection.commit()
    return {insp_no, deleted: true}
  } catch (err) {
    await connection.rollback()
    throw err
  } finally {
    connection.release()
  }
}

// looks for inspections based on filters:
// insp_no, con_no, proj_no, cont_no, date ranges,
// type of inspection, act_no, insp_by
export async function searchVisits(filters = {}) {
  const {
    insp_no,
    con_no,
    proj_no,
    cont_no,
    dateFrom,
    dateTo,
    insptype,
    insp_by,
    act_no,
  } = filters;

  const where = [];
  const params = [];

  if (insp_no) {
    where.push('i.insp_no LIKE ?');
    params.push(`%${insp_no.trim()}%`);
  }
  if (con_no) {
    where.push('i.con_no = ?');
    params.push(con_no.trim());
  }
  if (proj_no) {
    where.push('c.proj_no = ?');
    params.push(proj_no.trim());
  }
  if (cont_no) {
    where.push('c.cont_no = ?');
    params.push(cont_no.trim());
  }
  if (dateFrom) {
    where.push('i.inspdate >= ?');
    params.push(dateFrom);
  }
  if (dateTo) {
    where.push('i.inspdate <= ?');
    params.push(dateTo);
  }
  if (insptype) {
    where.push('i.insptype = ?');
    params.push(insptype);
  }
  if (insp_by) {
    where.push('i.insp_by LIKE ?');
    params.push(`%${insp_by.trim()}%`);
  }
  if (act_no) {
    where.push('v.act_no LIKE ?');
    params.push(`%${act_no.trim()}%`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT
       i.insp_no,
       i.con_no,
       i.inspdate,
       i.insptype,
       i.insp_by,
       i.verpct,
       v.act_no,
       v.verdict,
       rv.name AS verdict_name,
       r.weather,
       r.access
     FROM inspections i
     JOIN contracts c   ON c.con_no = i.con_no
     JOIN projects p    ON p.proj_no = c.proj_no
     JOIN contractors k ON k.cont_no = c.cont_no
     LEFT JOIN routine_insp r ON r.insp_no = i.insp_no
     LEFT JOIN verify_insp v  ON v.insp_no = i.insp_no
     LEFT JOIN ref_verdict rv ON rv.verdict_code = v.verdict
     ${whereClause}
     ORDER BY i.inspdate DESC, i.insp_no DESC`,
    params
  );

  return rows;
}

// gets an inspection record based on given inspection id
export async function getVisitById(insp_no) {
  const [rows] = await pool.query(
    `SELECT
       i.insp_no,
       i.con_no,
       i.inspdate,
       i.insptype,
       i.insp_by,
       i.findings,
       i.verpct,
       c.proj_no,
       p.projname,
       c.cont_no,
       k.contname,
       c.constat,
       r.weather,
       rw.name AS weather_name,
       r.access,
       v.act_no,
       v.evidref,
       v.verdict,
       rv.name AS verdict_name,
       corr.issue AS action_issue,
       corr.actstat AS action_status,
       corr.due_date AS action_due_date
     FROM inspections i
     JOIN contracts c        ON c.con_no = i.con_no
     JOIN projects p         ON p.proj_no = c.proj_no
     JOIN contractors k      ON k.cont_no = c.cont_no
     LEFT JOIN routine_insp r  ON r.insp_no = i.insp_no
     LEFT JOIN ref_weather rw  ON rw.weather_code = r.weather
     LEFT JOIN verify_insp v   ON v.insp_no = i.insp_no
     LEFT JOIN ref_verdict rv  ON rv.verdict_code = v.verdict
     LEFT JOIN corrections corr ON corr.act_no = v.act_no
     WHERE i.insp_no = ?`,
    [insp_no]
  );

  // returns null if rows[0] is null or undefined
  return rows[0] ?? null;
}

// creates a new corrections record
export async function createIssueUnderRoutine({
  insp_no,
  act_no,
  issue,
  due_date,
  severity,
  actstat = 'OP',
}) {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [visitRows] = await connection.query(`
      SELECT insp_no, insptype
      FROM inspections
      WHERE insp_no = ?`, [insp_no])

    if (visitRows.length === 0) {
      throw new Error(`Visit ${insp_no} not found`)
    }

    if (visitRows[0].insptype !== 'Routine') {
      throw new Error('Issues can only be created under routine visits')
    }

    await connection.query(`
      INSERT INTO corrections
      (act_no, insp_no, issue, due_date, done_dt, close_dt, response, severity, actstat)
      VALUES (?, ?, ?, ?, NULL, NULL, NULL, ?, ?)`, 
      [act_no, insp_no, issue, due_date, severity, actstat]
    )
    
    await connection.commit()
    return {act_no, insp_no, severity, actstat}
  } catch (err) {
    await connection.rollback()
    throw err
  } finally {
    connection.release()
  }
}

// looks for a record in corrections given filters:
// act_no, insp_no, con_no, severity, due date range, actstat
export async function searchCorrections(filters = {}) {
  const {
    act_no,
    insp_no,
    con_no,
    severity,
    dueFrom,
    dueTo,
    actstat,
  } = filters;

  const where = [];
  const params = [];

  if (act_no) {
    where.push('c.act_no LIKE ?');
    params.push(`%${act_no.trim()}%`);
  }
  if (insp_no) {
    where.push('(c.insp_no LIKE ? OR v.insp_no LIKE ?)');
    params.push(`%${insp_no.trim()}%`, `%${insp_no.trim()}%`);
  }
  if (con_no) {
    where.push('(i_origin.con_no = ? OR i_ver.con_no = ?)');
    params.push(con_no.trim(), con_no.trim());
  }
  if (severity) {
    where.push('c.severity = ?');
    params.push(severity.trim());
  }
  if (dueFrom) {
    where.push('c.due_date >= ?');
    params.push(dueFrom);
  }
  if (dueTo) {
    where.push('c.due_date <= ?');
    params.push(dueTo);
  }
  if (actstat) {
    where.push('c.actstat = ?');
    params.push(actstat.trim());
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT DISTINCT
       c.act_no,
       c.insp_no AS origin_insp_no,
       COALESCE(c.insp_no, v.insp_no) AS associated_visit,
       COALESCE(i_origin.con_no, i_ver.con_no) AS con_no,
       c.issue,
       c.severity,
       rs.name AS severity_name,
       c.due_date,
       c.actstat,
       st.name AS state_name,
       c.done_dt AS report_date,
       c.close_dt AS closure_date
     FROM corrections c
     LEFT JOIN ref_severity rs    ON rs.severity_code = c.severity
     LEFT JOIN ref_state st       ON st.state_code = c.actstat
     LEFT JOIN inspections i_origin ON i_origin.insp_no = c.insp_no
     LEFT JOIN verify_insp v      ON v.act_no = c.act_no
     LEFT JOIN inspections i_ver  ON i_ver.insp_no = v.insp_no
     ${whereClause}
     ORDER BY c.due_date ASC, c.act_no ASC`,
    params
  );

  return rows;
}

// gets all records of corrections given act_no
export async function getVerificationHistory(act_no) {
  const [actionRows] = await pool.query(
    `SELECT
       c.act_no,
       c.issue,
       c.severity,
       c.due_date,
       c.actstat,
       c.done_dt AS report_date,
       c.close_dt AS closure_date,
       c.response
     FROM corrections c
     WHERE c.act_no = ?`,
    [act_no]
  );

  if (actionRows.length === 0) {
    return null;
  }

  const [verifications] = await pool.query(
    `SELECT
       v.insp_no,
       i.con_no,
       i.inspdate,
       i.insp_by,
       i.findings,
       i.verpct,
       v.evidref,
       v.verdict,
       rv.name AS verdict_name
     FROM verify_insp v
     JOIN inspections i       ON i.insp_no = v.insp_no
     LEFT JOIN ref_verdict rv ON rv.verdict_code = v.verdict
     WHERE v.act_no = ?
     ORDER BY i.inspdate ASC, v.insp_no ASC`,
    [act_no]
  );

  return {
    action: actionRows[0],
    verifications,
  };
}

// deletes a record from correction, but 
// only if there are no verification records that exist
export async function deleteErroneousAction(act_no) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT act_no, actstat FROM corrections WHERE act_no = ?`,
      [act_no]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return null;
    }

    const [verRefs] = await conn.query(
      `SELECT insp_no FROM verify_insp WHERE act_no = ? LIMIT 1`,
      [act_no]
    );

    if (verRefs.length > 0) {
      throw new Error('Cannot delete action: verification records already exist for this action');
    }

    const [result] = await conn.query(
      `DELETE FROM corrections WHERE act_no = ?`,
      [act_no]
    );

    await conn.commit();
    return { act_no, deleted: result.affectedRows > 0 };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// gets report 4, which reviews corrective issues that arose from
// routine inspection visits within a given date range
export async function getReport4(params = {}) {
  const {
    dateFrom,
    dateTo,
    con_no,
    proj_no,
    severity,
    actstat,
    minActions = 0,
  } = params;

  if (!dateFrom || !dateTo) {
    throw new Error('Both dateFrom and dateTo are required for originating routine inspection dates');
  }

  const parsedMin = Number(minActions);
  if (!Number.isFinite(parsedMin) || parsedMin < 0) {
    throw new Error('minActions must be a nonnegative number');
  }

  const where = [
    `i.insptype = 'Routine'`,
    `i.inspdate >= ?`,
    `i.inspdate <= ?`,
  ];
  const queryParams = [dateFrom, dateTo];

  if (con_no && con_no.trim() !== '') {
    where.push('c.con_no = ?');
    queryParams.push(con_no.trim());
  }
  if (proj_no && proj_no.trim() !== '') {
    where.push('p.proj_no = ?');
    queryParams.push(proj_no.trim());
  }
  if (severity && severity.trim() !== '') {
    where.push('corr.severity = ?');
    queryParams.push(severity.trim());
  }
  if (actstat && actstat.trim() !== '') {
    where.push('corr.actstat = ?');
    queryParams.push(actstat.trim());
  }

  const havingClause =
    parsedMin > 0
      ? `HAVING COUNT(DISTINCT corr.act_no) >= ?`
      : `HAVING COUNT(DISTINCT corr.act_no) > 0`;

  if (parsedMin > 0) {
    queryParams.push(parsedMin);
  }

  const [rows] = await pool.query(
    `SELECT
       c.con_no,
       p.proj_no,
       p.projname,
       corr.severity,
       rs.name AS severity_name,
       corr.actstat,
       st.name AS state_name,
       COUNT(DISTINCT corr.act_no) AS action_count,
       COUNT(DISTINCT i.insp_no) AS originating_routine_count
     FROM corrections corr
     JOIN inspections i       ON i.insp_no = corr.insp_no
     JOIN contracts c         ON c.con_no = i.con_no
     JOIN projects p          ON p.proj_no = c.proj_no
     LEFT JOIN ref_severity rs ON rs.severity_code = corr.severity
     LEFT JOIN ref_state st    ON st.state_code = corr.actstat
     WHERE ${where.join(' AND ')}
     GROUP BY
       c.con_no,
       p.proj_no,
       p.projname,
       corr.severity,
       rs.name,
       corr.actstat,
       st.name
     ${havingClause}
     ORDER BY
       action_count DESC,
       c.con_no ASC,
       corr.severity ASC,
       corr.actstat ASC`,
    queryParams
  );

  if (rows.length === 0) {
    return {
      rows: [],
      message: 'No routine-visit issues match the selected criteria.',
    };
  }

  return {
    rows,
    message: null,
  };
}