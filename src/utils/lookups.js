import { pool } from '../db.js';

// every lookup returns [{ value, label }, ...], as expected by `optionsSource`
// `value` is the code that gets saved,
// `label` is the name the user sees.


const LOOKUPS = {
  // reference tables
  'municipalities': `
    SELECT muncode AS value, mun_name AS label
    FROM municipalities
    ORDER BY mun_name`,

  'provinces': `
    SELECT provcode AS value, provname AS label
    FROM provinces
    ORDER BY provname`,

  'project-statuses': `
    SELECT projstat_code AS value, name AS label
    FROM ref_projstat
    ORDER BY name`,

  'contract-statuses': `
    SELECT constat_code AS value, name AS label
    FROM ref_constat
    ORDER BY name`,

  'severities': `
    SELECT severity_code AS value, name AS label
    FROM ref_severity
    ORDER BY name`,

  'action-statuses': `
    SELECT state_code AS value, name AS label
    FROM ref_state
    ORDER BY name`,

  'correction-statuses': `
    SELECT state_code AS value, name AS label
    FROM ref_state
    ORDER BY name`,

  'weather': `
    SELECT weather_code AS value, name AS label
    FROM ref_weather
    ORDER BY name`,

  'verdicts': `
    SELECT verdict_code AS value, name AS label
    FROM ref_verdict
    ORDER BY name`,

  // record pickers (foreign keys for contracts, progress, inspections, ...)
  'projects': `
    SELECT proj_no AS value, CONCAT(proj_no, ' - ', projname) AS label
    FROM projects
    ORDER BY proj_no`,

  'contractors': `
    SELECT cont_no AS value, CONCAT(cont_no, ' - ', contname) AS label
    FROM contractors
    ORDER BY contname`,
  'contractors-ref': `
    SELECT regref AS value
    FROM contractors
    ORDER BY regref
  `,

  'corrective-actions': `
    SELECT act_no AS value, CONCAT(act_no, ' - ', LEFT(issue, 60)) AS label
    FROM corrections
    ORDER BY act_no`,

  'contracts': `
    SELECT contracts.con_no AS value,
           CONCAT(contracts.con_no, ' - ', projects.projname) AS label
    FROM contracts
    JOIN projects ON contracts.proj_no = projects.proj_no
    ORDER BY contracts.con_no`,

  'progress': `
    SELECT progress.rpt_no AS value, CONCAT(rpt_no, ' - ', projects.projname) AS label
    FROM progress
    JOIN contracts ON progress.con_no = contracts.con_no
    JOIN projects ON contracts.proj_no = projects.proj_no
    ORDER BY contracts.con_no`,
};

export async function lookupRoutes(app) {
  // GET /api/lookups/:name
  app.get('/api/lookups/:name', async (request, reply) => {
    const sql = Object.hasOwn(LOOKUPS, request.params.name) ? LOOKUPS[request.params.name] : null;

    if (!sql) {
      return reply.code(404).send({ message: 'Unknown lookup' });
    }

    const [rows] = await pool.query(sql);

    return reply.code(200).send(rows);
  });
}
