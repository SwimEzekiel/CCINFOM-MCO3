import { getAllContractors, getContractor, insertContractor, updateContractor, deleteContractor } from './service.js';

import { validateContractor, validateContractorUpdate } from './validator.js';

import { contractorColumns } from '../config/columns.js';
import { contractorFields } from '../config/fields.js';
import { contractorFilters } from '../config/filters.js';

export async function contractorRoutes(app) {
  // GET: list contractors with filters
  app.get('/api/contractors', async (request, reply) => {
    const rows = await getAllContractors(request.query);

    const response = {
      header: {
        title: 'Contractors',
        description: 'Registered contractors',
        key: 'contractor_no',
        editable: true,

        columns: contractorColumns,
        fields: contractorFields,
        filters: contractorFilters
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/contractors/:id', async (request, reply) => {
    const existing = await getContractor(request.params.id);

    if (!existing) {
      return reply.code(404).send({ message: 'Contractor not found' });
    }

    return reply.code(200).send(existing);
  });


  // POST: create contractor
  app.post('/api/contractors', { schema: validateContractor }, async (request, reply) => {
    await insertContractor(request.body);

    return reply.code(201).send({
      message: 'Contractor created successfully',
      contractor: request.body
    });
  });

  // PUT: update contractor
  app.put('/api/contractors/:id', { schema: validateContractorUpdate }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getContractor(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Contractor not found'
      });
    }

    await updateContractor(id, request.body);

    return reply.code(200).send({
      message: 'Contractor updated successfully',
      contractor: { cont_no: id, ...request.body }
    });
  });

  // DELETE: remove contractor
  app.delete('/api/contractors/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getContractor(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Contractor not found'
      });
    }

    await deleteContractor(id);

    return reply.code(200).send({
      message: 'Contractor deleted successfully'
    });
  });
}
