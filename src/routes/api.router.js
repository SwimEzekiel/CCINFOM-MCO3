import { getAllProjects, getProject, insertProject, updateProject, deleteProject } from '../services/queries.service.js';

import { validateProject } from '../validator/projects.validator.js';

export async function apiRoutes(app) {
  // GET: list projects with filters
  app.get('/api/projects', async (request, reply) => {
    const rows = await getAllProjects(request.query);

    const response = {
      header: {
        title: 'Projects',
        description: 'Infrastructure projects',
        key: 'proj_no',
        editable: true,

        // just get keys of first instance
        // this is kind of janky
        columns: Object.keys(rows[0] ?? {}).map(key => ({
          key,
          label: key
        }))
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  // POST: create project
  app.post('/api/projects', { schema: validateProject }, async (request, reply) => {
    await insertProject(request.body);

    return reply.code(201).send({
      message: 'Project created successfully',
      project: request.body
    });
  });

  // PUT: update project
  app.put('/api/projects/:id', { schema: validateProject }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getProject(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Project not found'
      });
    }

    await updateProject(id, request.body);

    return reply.code(200).send({
      message: 'Project updated successfully',
      project: request.body
    });
  });

  // DELETE: remove project
  app.delete('/api/projects/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getProject(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Project not found'
      });
    }

    await deleteProject(id);

    return reply.code(200).send({
      message: 'Project deleted successfully'
    });
  });
}
