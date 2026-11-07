import { pool } from '../db.js';

// wow put queries here

export async function getWhatever() {
	return await pool.query("SELECT * FROM employee");
}
