import fs from 'fs';

import { getWhatever } from '../services/queries.service.js';

const index = fs.readFileSync('./public/index.html', 'utf-8');

// put front end stuff here

export async function viewRoutes(app) {
	app.get('/', async (request, reply) => {

		reply
			.code(200)
			.header('Content-Type', 'text/html; charset=utf-8')
			.send(index)

		const result = await getWhatever();
		console.log(result[0]);
	});
}
