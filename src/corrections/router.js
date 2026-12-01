import { getAllCorrections, getCorrection, insertCorrection, updateCorrection, deleteCorrection } from './service.js';

import { validateCorrection, validateCorrectionUpdate } from './validator.js';

import { correctionColumns } from '../config/columns.js';
import { correctionFields } from '../config/fields.js';
import { correctionFilters } from '../config/filters.js';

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
    await insertCorrection(request.body);

    return reply.code(201).send({
      message: 'Correction created successfully',
      correction: request.body
    });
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

    await updateCorrection(id, request.body);

    return reply.code(200).send({
      message: 'Correction updated successfully',
      correction: { act_no: id, ...request.body }
    });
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

    await deleteCorrection(id);

    return reply.code(200).send({
      message: 'Correction deleted successfully'
    });
  });
}
