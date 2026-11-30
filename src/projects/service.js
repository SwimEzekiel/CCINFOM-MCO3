import { projectFilters } from '../config/filters.config.js';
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
    SELECT *
    FROM projects
    ${where}
    ORDER BY apprdate DESC, proj_no ASC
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
    proj_no,
    projname,
    worktype,
    scope,
    full_location: { location, muncode, provcode },
    apprdate,
    budget,
    projstat
  } = body;

  const [result] = await pool.query(`
    INSERT INTO projects (
      proj_no, projname, worktype, scope,
      location, muncode, provcode,
      apprdate, budget, projstat
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    proj_no, projname, worktype, scope,
    location, muncode, provcode,
    apprdate, budget, projstat
  ]);

  return result;
}

export async function updateProject(id, body) {
  const {
    proj_no,
    projname,
    worktype,
    scope,
    full_location: { location, muncode, provcode },
    apprdate,
    budget,
    projstat
  } = body;

  const [result] = await pool.query(`
    UPDATE projects
    SET
      proj_no = ?,
      projname = ?,
      worktype = ?,
      scope = ?,
      location = ?,
      muncode = ?,
      provcode = ?,
      apprdate = ?,
      budget = ?,
      projstat = ?
    WHERE id = ?
  `, [
    proj_no, projname, worktype, scope,
    location, muncode, provcode,
    apprdate, budget, projstat,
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
