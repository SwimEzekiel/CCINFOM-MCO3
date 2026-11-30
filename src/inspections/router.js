import { getAllRoutineInsp, getRoutineInsp, insertRoutineInsp, updateRoutineInsp, deleteRoutineInsp } from './service.js';

import { validateRoutineInsp, validateRoutineInspUpdate } from './validator.js';

export async function routineInspRoutes(app) {
  // GET: list routine inspections with filters
  app.get('/api/inspections', async (request, reply) => {
    const rows = await getAllRoutineInsp(request.query);

    const response = {
      header: {
        title: 'Routine Inspections',
        description: 'Routine inspection details',
        key: 'insp_no',
        editable: true,

        columns: Object.keys(rows[0] ?? {}).map(key => ({
          key,
          label: key
        }))
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  // POST: create routine inspection (insp_no must already exist in inspections)
  app.post('/api/inspections', { schema: validateRoutineInsp }, async (request, reply) => {
    await insertRoutineInsp(request.body);

    return reply.code(201).send({
      message: 'Routine inspection created successfully',
      routineInsp: request.body
    });
  });

  // PUT: update routine inspection
  app.put('/api/inspections/:id', { schema: validateRoutineInspUpdate }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getRoutineInsp(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Routine inspection not found'
      });
    }

    await updateRoutineInsp(id, request.body);

    return reply.code(200).send({
      message: 'Routine inspection updated successfully',
      routineInsp: { insp_no: id, ...request.body }
    });
  });

  // DELETE: remove routine inspection
  app.delete('/api/routine-insp/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getRoutineInsp(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Routine inspection not found'
      });
    }

    await deleteRoutineInsp(id);

    return reply.code(200).send({
      message: 'Routine inspection deleted successfully'
    });
  });
}
