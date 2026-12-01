import { getAllProgress, getProgress, insertProgress, updateProgress, deleteProgress } from './service.js';

import { validateProgress, validateProgressUpdate } from './validator.js';

import { progressColumns } from '../config/columns.js';
import { progressFields } from '../config/fields.js';
import { progressFilters } from '../config/filters.js';

export async function progressRoutes(app) {
  // GET: list progress reports with filters
  app.get('/api/progress', async (request, reply) => {
    const rows = await getAllProgress(request.query);

    const response = {
      header: {
        title: 'Progress Reports',
        description: 'Contract progress reports',
        // composite primary key (con_no + rpt_no)
        key: ['contract_no', 'report_no'],
        editable: true,

        columns: progressColumns,
        fields: progressFields,
        filters: progressFilters
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/progress/:con_no/:rpt_no', async (request, reply) => {
    const { con_no, rpt_no } = request.params;
    const existing = await getProgress(con_no, rpt_no);

    if (!existing) {
      return reply.code(404).send({ message: 'Progress not found' });
    }

    return reply.code(200).send(existing);
  });

  // POST: create progress report
  app.post('/api/progress', { schema: validateProgress }, async (request, reply) => {
    await insertProgress(request.body);

    return reply.code(201).send({
      message: 'Progress report created successfully',
      progress: request.body
    });
  });

  // PUT: update progress report
  app.put('/api/progress/:con_no/:rpt_no', { schema: validateProgressUpdate }, async (request, reply) => {
    const { con_no, rpt_no } = request.params;

    const existing = await getProgress(con_no, rpt_no);

    if (!existing) {
      return reply.code(404).send({
        message: 'Progress report not found'
      });
    }

    await updateProgress(con_no, rpt_no, request.body);

    return reply.code(200).send({
      message: 'Progress report updated successfully',
      progress: { con_no, rpt_no, ...request.body }
    });
  });

  // DELETE: remove progress report
  app.delete('/api/progress/:con_no/:rpt_no', async (request, reply) => {
    const { con_no, rpt_no } = request.params;

    const existing = await getProgress(con_no, rpt_no);

    if (!existing) {
      return reply.code(404).send({
        message: 'Progress report not found'
      });
    }

    await deleteProgress(con_no, rpt_no);

    return reply.code(200).send({
      message: 'Progress report deleted successfully'
    });
  });
}
