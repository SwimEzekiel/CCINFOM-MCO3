import fs from 'fs';

const indexhtml = fs.readFileSync('./public/index.html', 'utf-8');
const indexjs = fs.readFileSync('./public/index.js', 'utf-8');

// put front end stuff here

export async function viewRoutes(app) {
	app.get('/', async (request, reply) => {
		reply
			.code(200)
			.header('Content-Type', 'text/html; charset=utf-8')
			.send(indexhtml)
	});

	app.get('/index.js', async (request, reply) => {
		reply
			.code(200)
			.header('Content-Type', 'text/javascript; charset=utf-8')
			.send(indexjs)
	});
}
