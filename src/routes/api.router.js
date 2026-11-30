import { getAllProjects, getProject, insertProject } from '../services/queries.service.js';
import { validateProject } from '../validator/projects.validator.js';

export async function apiRoutes(app) {

  // will add schema l8r

	app.get('/api/', async (request, reply) => {
    const result = await getAllProjects();

    return reply.code(200).send(result[0]);
  });

  app.get('/api/projects', async (request, reply) => {
    const rows = await getAllProjects();

    const response = {
      header: {
        title: 'Projects',
        description: 'Infrastructure projects',
        key: 'proj_no',
        editable: true,

        // just get keys of first instance
        // this is kind of janky
        columns: Object.keys(rows[0]).map(key => ({
          key,
          label: key
        })),
        filters: []
      },
      body: rows
    };

    console.log(response);

    return reply.code(200).send(response);
  });

  app.get('/api/projects/:id', async (request, reply) => {
    const idNum = request.params.id;
    const result = await getProject(idNum);

    if (!result[0]) {
      return reply.code(404).send({
        error: `project with id num ${idNum} not found`
      })
    };
    return reply.code(200).send(result[0]);

  });

  app.post('/api/projects', { schema: validateProject }, async (request, reply) => {
    const { projectName } = request.body;

    await insertProject(projectName);

    return reply.code(201).send({
      message: "WOW amazing"
    });
  });

  // add separate schema later
  app.put('/api/projects/:id', async (request, reply) => {
    const idNum = requests.params.id
    const updates = request.body

    return reply.code(200).send({
      message: "updated!"
    });

  });
}

/*
 *
 */