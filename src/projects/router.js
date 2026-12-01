import { getAllProjects, getProject, insertProject, updateProject, deleteProject } from './service.js';
import { validateProject } from './validator.js';

import { projectColumns } from '../config/columns.js';
import { projectFields } from '../config/fields.js';
import { projectFilters } from '../config/filters.js';

export async function projectRoutes(app) {
  // GET: list projects with filters
  app.get('/api/projects', async (request, reply) => {
    const rows = await getAllProjects(request.query);

    const response = {
      header: {
        title: 'Projects',
        description: 'Infrastructure projects',
        key: 'project_no',
        editable: true,

        // just get keys of first instance
        // this is kind of janky
        columns: projectColumns,
        fields: projectFields,
        filters: projectFilters,
      },
      body: rows
    };

    // console.log(JSON.stringify(response, null, 4))

    return reply.code(200).send(response);
  });

  app.get('/api/projects/:id', async (request, reply) => {
    const existing = await getProject(request.params.id);

    if (!existing) {
      return reply.code(404).send({ message: 'Project not found' });
    }

    return reply.code(200).send(existing);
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
