import { getAllContracts, getContract, insertContract, updateContract, deleteContract } from './service.js';

import { validateContract, validateContractUpdate } from './validator.js';

import { contractColumns } from '../config/columns.js';
import { contractFields } from '../config/fields.js';
import { contractFilters } from '../config/filters.js';

export async function contractRoutes(app) {
  // GET: list contracts with filters
  app.get('/api/contracts', async (request, reply) => {
    const rows = await getAllContracts(request.query);

    const response = {
      header: {
        title: 'Contracts',
        description: 'Project contracts',
        key: 'contract_no',
        editable: true,

        columns: contractColumns,
        fields: contractFields,
        filters: contractFilters
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/contracts/:id', async (request, reply) => {
    const existing = await getContract(request.params.id);

    if (!existing) {
      return reply.code(404).send({ message: 'Contract not found' });
    }

    return reply.code(200).send(existing);
  });

  // POST: create contract
  app.post('/api/contracts', { schema: validateContract }, async (request, reply) => {
    await insertContract(request.body);

    return reply.code(201).send({
      message: 'Contract created successfully',
      contract: request.body
    });
  });

  // PUT: update contract
  app.put('/api/contracts/:id', { schema: validateContractUpdate }, async (request, reply) => {
    const { id } = request.params;

    const existing = await getContract(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Contract not found'
      });
    }

    await updateContract(id, request.body);

    return reply.code(200).send({
      message: 'Contract updated successfully',
      contract: { con_no: id, ...request.body }
    });
  });

  // DELETE: remove contract
  app.delete('/api/contracts/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await getContract(id);

    if (!existing) {
      return reply.code(404).send({
        message: 'Contract not found'
      });
    }

    await deleteContract(id);

    return reply.code(200).send({
      message: 'Contract deleted successfully'
    });
  });
}
