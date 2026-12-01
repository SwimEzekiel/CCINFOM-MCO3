import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host: 'localhost', // change if ever
  user: process.env.MYSQL_USER,
	port: process.env.MYSQL_PORT,
	password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
	dateStrings: ['DATE']
}).promise();
