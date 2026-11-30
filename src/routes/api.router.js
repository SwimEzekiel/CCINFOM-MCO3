import { getWhatever, getAllProjects, getProject, insertProject,
  addProject, readProjects, readProject, completeProject, cleanProjects,
  addContract, readContracts, readContract, correctContract, cleanContracts,
} from '../services/queries.service.js';
import { validateProject, validProject } from '../validator/projects.validator.js';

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

/****************
 *   PROJECTS   *
 ****************/
export async function projRoutes(app){
  // add schema

  // CREATE a project
  app.post('/api/projects/:proj_no', { schema: validProject},  async (request, reply) => {
    const proj_no = request.params.proj_no
    const {
      projname, worktype, location, scope, apprdate, budget, 
      compdate, accptref, muncode, provcode, projstat
    } = request.body

    await addProject(proj_no, worktype, location, scope, apprdate, budget, 
                     compdate, accptref, muncode, provcode, projstat)
      
    return reply.code(201).send({
      message: "Project added!"
    })
  })

  // READ all projects
  app.get('/api/projects', async (request, reply) => {
    const result = await readProjects()
    return reply.code(200).send(result[0])
  })
  // READ a project
  app.get('api/projects/:proj_no', async (request, reply) => {
    const { proj_no } = request.params.proj_no
    const result = await readProjects(proj_no)
    return reply.code(200).send(result[0])
  })

  // UPDATE projects
  app.put('/api/projects/:proj_no', async (request, reply) => {
    const { proj_no } = request.params.proj_no
    const { compdate, accptref} = request.body

    await completeProject(proj_no, compdate, accptref)

    return reply.code(200).send({
      message: "Project updated!"
    })
  })

  // DELETE (erroneous) projects
  app.delete('/api/projects', async (request, reply) => {
    await cleanProjects()
    return reply.code(200).send({
      message: "Erroneous projects deleted!"
    })
  })
}

/*****************
 *   CONTRACTS   *
 *****************/