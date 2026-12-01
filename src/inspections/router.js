import {
  getAllInspections,
  getInspection,
  insertInspection,
  updateInspection,
  deleteInspection
} from './service.js';
import { validateInspection, validateInspectionUpdate } from './validator.js';
import { inspectionColumns } from '../config/columns.js';
import { inspectionFields } from '../config/fields.js';
import { inspectionFilters } from '../config/filters.js';

function sendError(reply, err) {
  if (err.validation) {
    return reply.code(400).send({
      message: 'Validation failed',
      errors: err.validation.map((v) => v.message)
    });
  }
  const code = err.statusCode || (err.code === 'ER_ROW_IS_REFERENCED_2' ? 409 : 500);
  return reply.code(code).send({
    message: err.message || 'Internal server error',
    details: err.details
  });
}

export async function inspectionRoutes(app) {
  app.get('/api/inspections', async (request, reply) => {
    try {
      const rows = await getAllInspections(request.query);
      return reply.code(200).send({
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
      });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  app.get('/api/inspections/:id', async (request, reply) => {
    try {
      const existing = await getInspection(request.params.id);
      if (!existing) {
        return reply.code(404).send({ message: 'Inspection not found' });
      }
      return reply.code(200).send(existing);
    } catch (err) {
      return sendError(reply, err);
    }
  });

  app.post('/api/inspections', { schema: validateInspection }, async (request, reply) => {
    try {
      const created = await insertInspection(request.body);
      return reply.code(201).send({
        message: 'Inspection created successfully',
        inspection: created
      });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  app.put('/api/inspections/:id', { schema: validateInspectionUpdate }, async (request, reply) => {
    try {
      const updated = await updateInspection(request.params.id, request.body);
      return reply.code(200).send({
        message: 'Inspection updated successfully',
        inspection: updated
      });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  app.delete('/api/inspections/:id', async (request, reply) => {
    try {
      const deleted = await deleteInspection(request.params.id);
      if (!deleted) {
        return reply.code(404).send({ message: 'Inspection not found' });
      }
      return reply.code(200).send({ message: 'Inspection deleted successfully' });
    } catch (err) {
      return sendError(reply, err);
    }
  });
}