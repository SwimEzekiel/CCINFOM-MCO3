import { getAllCorrections, getCorrection, insertCorrection, updateCorrection, deleteCorrection } from './service.js';

import { validateCorrection, validateCorrectionUpdate } from './validator.js';

import { correctionColumns } from '../config/columns.js';
import { correctionFields } from '../config/fields.js';
import { correctionFilters } from '../config/filters.js';

function sendServiceError(error, reply) {
  if (error.statusCode === 400 || error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_ROW_IS_REFERENCED_2') {
    return reply.code(400).send({
      message: error.sqlMessage || error.message || 'Invalid corrective action request'
    });
  }
  throw error;
}

export async function correctionRoutes(app) {
  // GET: list corrective actions with filters
  app.get('/api/corrective-actions', async (request, reply) => {
    const rows = await getAllCorrections(request.query);

    const response = {
      header: {
        title: 'Corrections',
        description: 'Corrective actions',
        key: 'act_no',
        editable: true,

        columns: correctionColumns,
        fields: correctionFields,
        filters: correctionFilters
      },
      body: rows
    };

    // console.log(response);

    return reply.code(200).send(response);
  });

  app.get('/api/corrective-actions/:id', async (request, reply) => {
    const existing = await getCorrection(request.params.id);

    if (!existing) {
      return reply.code(404).send({ message: 'Corrective action not found' });
    }

    return reply.code(200).send(existing);
  });

  // POST: create correction
  app.post('/api/corrective-actions', { schema: validateCorrection }, async (request, reply) => {
    try {
      const created = await insertCorrection(request.body);

      return reply.code(201).send({
        message: 'Correction created successfully',
        correction: { act_no: created.act_no, ...request.body }
      });
    } catch (error) {
      return sendServiceError(error, reply);
    }
  });

  // PUT: update correction
  app.put('/api/corrective-actions/:id', { schema: validateCorrectionUpdate }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getCorrection(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Correction not found'
      });
    }

    try {
      await updateCorrection(id, request.body);

      return reply.code(200).send({
        message: 'Correction updated successfully',
        correction: { act_no: id, ...request.body }
      });
    } catch (error) {
      return sendServiceError(error, reply);
    }
  });

  // DELETE: remove correction
  app.delete('/api/corrective-actions/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getCorrection(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Correction not found'
      });
    }

    try {
      await deleteCorrection(id);

      return reply.code(200).send({
        message: 'Correction deleted successfully'
      });
    } catch (error) {
      return sendServiceError(error, reply);
    }
  });
}
