import { pool } from '../db.js';

// wow put queries here

// export async function getWhatever() {
// 	return await pool.query("SELECT * FROM employee");
// }

// temp queries
export async function getAllProjects() {
  // index 2 of the return is the metadata
  const [rows] = await pool.query("SELECT * FROM projects");
  return rows;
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
