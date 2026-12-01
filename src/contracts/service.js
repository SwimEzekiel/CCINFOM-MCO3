import { contractFilters } from '../config/filters.js';
import { pool } from '../db.js';

export async function getAllContracts(query = {}) {
  const conditions = [];
  const values = [];

  for (const [param, { column, operator = '=' }] of Object.entries(contractFilters)) {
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
      contracts.con_no AS contract_no,
      projects.proj_no AS project_no,
      contractors.cont_no AS contractor_no,
      contractors.contname AS contractor,
      DATE_FORMAT(contracts.awarddt, '%b %e, %Y') AS award_date,
      DATE_FORMAT(contracts.startdt, '%b %e, %Y') AS start_date,
      DATE_FORMAT(contracts.endplan, '%b %e, %Y') AS planned_end,
      DATE_FORMAT(contracts.endact, '%b %e, %Y') AS actual_end,
      FORMAT(contracts.amount, 2) AS contract_amount,
      contracts.siteeng AS site_engineer,
      ref_constat.name AS status

    FROM contracts
    JOIN projects ON contracts.proj_no = projects.proj_no
    JOIN contractors ON contracts.cont_no = contractors.cont_no
    JOIN ref_constat ON contracts.constat = ref_constat.constat_code

    ${where}
    ORDER BY contracts.awarddt DESC, contracts.con_no ASC
  `, values);

  return rows;
}

export async function getContract(id) {
  const [rows] = await pool.query(
    `SELECT *
     FROM contracts
     WHERE con_no = ?`, [id]
  );
  return rows[0];
}

export async function insertContract(body) {
  const {
    proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact,
    siteeng, constat
  } = body;

  const year = awarddt.slice(0, 4);

  for (let attempt = 0; attempt < 3; attempt++) {
    const [[{ last }]] = await pool.query(`
      SELECT MAX(CAST(SUBSTRING_INDEX(con_no, '-', -1) AS UNSIGNED)) AS last
      FROM contracts
      WHERE con_no LIKE ?
    `, [`CON-${year}-%`]);

    const con_no = `CON-${year}-${String((last ?? 0) + 1).padStart(3, '0')}`;

    try {
      const award = new Date(awarddt)
      const plan = new Date(endplan)
      const act = new Date(endact)
      const now = new Date()

      if (plan < now || act < now) throw new Error("End in past")
      if (award > now) throw new Error("Award in future")
      if (constat == 'C' && endact == null) throw new Error("Completed without endact")
      
      const [result] = await pool.query(`
        INSERT INTO contracts (
          con_no, proj_no, cont_no,
          awarddt, startdt, endplan, amount, endact,
          siteeng, constat
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        con_no, proj_no, cont_no,
        awarddt, startdt, endplan, amount, endact ?? null,
        siteeng, constat
      ]);

      return { ...result, con_no };
    } catch (error) {
      console.log(error.message)
    }
  }
}

export async function updateContract(id, body) {
  const {
    proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact,
    siteeng, constat
  } = body;

  try {
    const award = new Date(awarddt)
    const plan = new Date(endplan)
    const act = new Date(endact)
    const now = new Date()

    if (plan < now || act < now) throw new Error("End in past")
    if (award > now) throw new Error("Award in future")
    if (constat == 'C' && endact == null) throw new Error("Completed without endact")
  } catch (error) {
    console.log(error.message)
  }

  const [result] = await pool.query(`
    UPDATE contracts
    SET
      proj_no = ?,
      cont_no = ?,
      awarddt = ?,
      startdt = ?,
      endplan = ?,
      amount = ?,
      endact = ?,
      siteeng = ?,
      constat = ?
    WHERE con_no = ?
  `, [
    proj_no, cont_no,
    awarddt, startdt, endplan, amount, endact ?? null,
    siteeng, constat,
    id
  ]);

  return result;
}

export async function deleteContract(id) {
  const [result] = await pool.query(
    'DELETE FROM contracts WHERE con_no = ?',
    [id]
  );

  return result.affectedRows;
}
