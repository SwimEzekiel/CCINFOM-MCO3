// put front end stuff here

export async function viewRoutes(app) {
	app.get('/', async (request, reply) => {
    reply.sendFile('index.html');
	});

	app.get('/index.js', async (request, reply) => {
    reply.sendFile('index.js');
	});
}
