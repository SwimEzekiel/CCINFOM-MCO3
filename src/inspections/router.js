import { getAllInspections, getInspection, insertInspection, updateInspection, deleteInspection } from './service.js';

import { validateInspection, validateInspectionUpdate } from './validator.js';

import { inspectionColumns } from '../config/columns.js';
import { inspectionFields } from '../config/fields.js';
import { inspectionFilters } from '../config/filters.js';

export async function inspectionRoutes(app) {
  // GET: list inspections with filters
  app.get('/api/inspections', async (request, reply) => {
    const rows = await getAllInspections(request.query);

    const response = {
      header: {
        title: 'Inspections',
        description: 'Site inspections',
        key: 'inspection_no',
        editable: true,

        columns: inspectionColumns,
        fields: inspectionFields,
        filters: inspectionFilters
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/inspections/:id', async (request, reply) => {
    const existing = await getInspection(request.params.id);

    if (!existing) {
      return reply.code(404).send({ message: 'Inspection not found' });
    }

    return reply.code(200).send(existing);
  });

  // POST: create inspection
  app.post('/api/inspections', { schema: validateInspection }, async (request, reply) => {
    await insertInspection(request.body);

    return reply.code(201).send({
      message: 'Inspection created successfully',
      inspection: request.body
    });
  });

  // PUT: update inspection
  app.put('/api/inspections/:id', { schema: validateInspectionUpdate }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getInspection(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Inspection not found'
      });
    }

    await updateInspection(id, request.body);

    return reply.code(200).send({
      message: 'Inspection updated successfully',
      inspection: { insp_no: id, ...request.body }
    });
  });

  // DELETE: remove inspection
  app.delete('/api/inspections/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getInspection(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Inspection not found'
      });
    }

    await deleteInspection(id);

    return reply.code(200).send({
      message: 'Inspection deleted successfully'
    });
  });
}
