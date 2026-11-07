import fs from 'fs';

const index = fs.readFileSync('./public/index.html', 'utf-8');

// put back end stuff here

export async function apiRoutes(app) {

	// TO DO: change this as needed

	app.get('/api/', async (request, reply) => {

		reply
			.code(200)
			.header('Content-Type', 'text/html; charset=utf-8')
			.send(index)

		const result = await pool.query("SELECT * FROM employee");
		console.log(result[0]);
	});
}
