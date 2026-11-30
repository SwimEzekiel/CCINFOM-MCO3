import { pool } from '../db.js';

// wow put queries here

// export async function getWhatever() {
// 	return await pool.query("SELECT * FROM employee");
// }

// temp queries
export async function getProject(id) {
  // INGATAN SQL QUERIES PARA DI VULNERABLE TO SQL INJECTIONS!!!! NOTE TO SELF TO
  return await pool.query(`SELECT * FROM projects WHERE id = ?`, [id])
}

export async function insertProject(name) {
  return await pool
    .query(`INSERT INTO projects (name)
            VALUES (?)`, [name])
}


/****************
 *   PROJECTS   *
 ****************/
export async function addProject(proj_no, projname, worktype, location, scope, apprdate, budget, compdate, accptref, muncode, provcode, projstat) {
  return await pool
    .query(`
      INSERT INTO projects 
      (proj_no, projname, worktype, location, scope, apprdate, budget, compdate, accptref, muncode, provcode, projstat)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ,[proj_no, projname, worktype, location, scope, apprdate, budget, compdate, accptref, muncode, provcode, projstat])
}

export async function readProjects(){
  return await pool.query(
    `SELECT * 
     FROM projects
     ORDER BY apprdate DESC, proj_no`
  )
}
export async function readProject(proj_no){
  return await pool.query(
    `SELECT * 
     FROM projects 
     WHERE proj_no = ?`
    ,[proj_no])
}

export async function completeProject(proj_no, compdate, accptref){
  return await pool
    .query(
      `UPDATE projects
       SET compdate = ?, 
       accptref = ?, 
       projstat = "CO"
       WHERE proj_no = ?`,
    [compdate, accptref, proj_no])
}

export async function cleanProjects(){
  return await pool
    .query(
      `DELETE FROM projects p
       WHERE NOT EXISTS (
       SELECT 1
       FROM contracts c
       WHERE c.proj_no = p.proj_no)`
    )
}

/*****************
 *   CONTRACTS   *
 *****************/
export async function addContract(con_no, proj_no, cont_no, awarddt, startdt, endplan, amount, endact, siteeng, constat) {
  return await pool
    .query(
      `INSERT INTO contracts 
       (con_no, proj_no, cont_no, awarddt, startdt, endplan, amount, endact, siteeng, constat)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ,[con_no, proj_no, cont_no, awarddt, startdt, endplan, amount, endact, siteeng, constat])
}

export async function readContracts(){
  return await pool.query(`
    SELECT * 
    FROM contracts
    ORDER BY awarddt DESC, con_no
  `)
}
export async function readContract(con_no){
  return await pool.query(
    `SELECT * 
     FROM contracts 
     WHERE con_no = ?`
  ,[con_no])
}

export async function correctContract(con_no, constat, compdate){
  return await pool.query(`
    UPDATE contracts
    SET constat = ?,
    compdate = ?
    WHERE con_no = ?
    `, [constat, compdate, con_no])
}

export async function cleanContracts(){
  return await pool.query(`
    DELETE FROM contracts c
    WHERE NOT EXISTS 
    (
    SELECT 1
    FROM progress p
    WHERE c.con_no = p.con_no
    )
  `)
}