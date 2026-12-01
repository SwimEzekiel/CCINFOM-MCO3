import { projectFilters } from '../config/filters.js';
import { pool } from '../db.js';

// wow put queries here

export async function getAllProjects(query = {}) {
  const conditions = [];
  const values = [];

  // loop through each entry of filters
  for (const [param, { column, operator = '=' }] of Object.entries(projectFilters)) {
    // skip if it's not included in the query
    if (query[param] == null || query[param] === '')
      continue;

    // otherwise add it to the list of conditions
    conditions.push(`${column} ${operator} ?`);

    // add the actual values to replace the placeholder ?s
    values.push(
      operator === 'LIKE' ? `%${query[param]}%` : query[param]
    );
  }

  // chain WHERE clauses if present
  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const [rows] = await pool.query(`
    SELECT
      projects.projname AS project_name,
      projects.proj_no AS project_no,
      projects.worktype AS work_type,
      projects.location,
      projects.scope,
      municipalities.mun_name AS municipality,
      provinces.provname AS province,
      DATE_FORMAT(projects.apprdate, '%b %e, %Y') AS approval_date,
      FORMAT(projects.budget, 2) AS budget,
      DATE_FORMAT(projects.compdate, '%b %e, %Y') AS completion_date,
      projects.accptref AS acceptance_reference,
      ref_projstat.name AS status

    FROM projects
    JOIN ref_projstat ON projects.projstat = ref_projstat.projstat_code
    JOIN municipalities ON projects.muncode = municipalities.muncode
    JOIN provinces ON projects.provcode = provinces.provcode

    ${where}
    ORDER BY projects.apprdate DESC, projects.proj_no ASC
  `, values);

  return rows;
}

export async function getProject(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM projects
     WHERE proj_no = ?`, [id]
  );
  return rows[0];
}

export async function insertProject(body) {
  const {
    projname,
    worktype,
    location,
    scope,
    apprdate,
    budget,
    compdate = null,
    accptref = null,
    muncode,
    provcode,
    projstat
  } = body;

  const year = apprdate.slice(0, 4);

  // retry in case two requests grab the same number at the same time
  for (let attempt = 0; attempt < 3; attempt++) {
    const [[{ last }]] = await pool.query(`
      SELECT MAX(CAST(SUBSTRING_INDEX(proj_no, '-', -1) AS UNSIGNED)) AS last
      FROM projects
      WHERE proj_no LIKE ?
    `, [`PRJ-${year}-%`]);

    const proj_no = `PRJ-${year}-${String((last ?? 0) + 1).padStart(3, '0')}`;

    try {
      const appr = new Date(apprdate)
      const now = new Date()

      if (appr > now) throw new Error("MALI YUNG APPR")

      try {
        if (projstat == 'CO' && (compdate == null || accptref == null))
          throw new Error("Ders a problem")
        if (compdate > now)
          throw new Error()
      } catch (error) {
        if (compdate == null)
          throw new Error("Marked completed but no completion date.")
        else if (accptref == null)
          throw new Error("Marked completed but no acceptance reference.")
        else
          throw new Error("Completion in future")
      }

      if (compdate != null) {
        const comp = new Date(compdate)
        if (comp < appr) throw new Error("MALI YUNG COMPDATEE")
      }

      const [result] = await pool.query(`
        INSERT INTO projects (
          proj_no, projname, worktype, location, scope,
          apprdate, budget, compdate, accptref,
          muncode, provcode, projstat
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        proj_no, projname, worktype, location, scope,
        apprdate, budget, compdate, accptref,
        muncode, provcode, projstat
      ]);

      return { ...result, proj_no };
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) {
        throw error;
      } else {
        throw error
      }
    }
  }
}

export async function updateProject(id, body) {
  const {
    projname,
    worktype,
    location,
    scope,
    apprdate,
    budget,
    compdate = null,
    accptref = null,
    muncode,
    provcode,
    projstat
  } = body;

  try {
    if (projstat == 'CO' && (compdate == null || accptref == null)) throw new Error("Ders a problem")
    if (compdate > now) throw new Error()
  } catch (error) {
    if (compdate == null) throw new Error("Marked completed but no completion date.")
    else if (accptref == null) throw new Error("Marked completed but no acceptance reference.")
    else throw new Error("Completion in future")
  }

  const [result] = await pool.query(`
    UPDATE projects
    SET
      projname = ?,
      worktype = ?,
      location = ?,
      scope = ?,
      apprdate = ?,
      budget = ?,
      compdate = ?,
      accptref = ?,
      muncode = ?,
      provcode = ?,
      projstat = ?
    WHERE proj_no = ?
  `, [
    projname, worktype, location, scope,
    apprdate, budget, compdate, accptref,
    muncode, provcode, projstat,
    id
  ]);

  return result;
}

export async function deleteProject(id) {
  const [result] = await pool.query(
    'DELETE FROM projects WHERE proj_no = ?',
    [id]
  );

  return result.affectedRows;
}
