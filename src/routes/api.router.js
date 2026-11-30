import {
  getContracts,
  addVisit,
  getInspections,
  updateRoutine,
  updateVerify,
  deleteVisit,
  searchVisits,
  getVisitById,
  createIssueUnderRoutine,
  searchCorrections,
  getVerificationHistory,
  deleteErroneousAction,
  getReport4,
} from '../services/queries.service.js';
import { validateProject } from '../validator/projects.validator.js';

export async function apiRoutes(app) {
  app.get('/api/', async (request, reply) => {
    const result = await getWhatever();
    return reply.code(200).send(result[0]);
  });

  app.get('/api/projects', async (request, reply) => {
    const result = await getAllProjects();
    return reply.code(200).send(result[0]);
  });

  app.get('/api/projects/:id', async (request, reply) => {
    const idNum = request.params.id;
    const result = await getProject(idNum);

    if (!result[0]) {
      return reply.code(404).send({
        error: `project with id num ${idNum} not found`,
      });
    }
    return reply.code(200).send(result[0]);
  });

  app.post('/api/projects', { schema: validateProject }, async (request, reply) => {
    const { projectName } = request.body;
    await insertProject(projectName);

    return reply.code(201).send({
      message: 'WOW amazing',
    });
  });

  // Inspections 

  app.get('/api/contracts', async (request, reply) => {
    const rows = await getContracts();
    return reply.code(200).send(rows);
  });

  app.get('/api/inspections/search', async (request, reply) => {
    const rows = await searchVisits(request.query);
    return reply.code(200).send(rows);
  });

  app.get('/api/inspections/recent', async (request, reply) => {
    const [rows] = await getInspections();
    return reply.code(200).send(rows);
  });

  app.get('/api/inspections/:insp_no', async (request, reply) => {
    const visit = await getVisitById(request.params.insp_no);
    if (!visit) {
      return reply.code(404).send({ error: `Inspection ${request.params.insp_no} not found` });
    }
    return reply.code(200).send(visit);
  });

  app.post('/api/inspections', async (request, reply) => {
    try {
      await addVisit(request.body);
      return reply.code(201).send({ message: 'Visit added', insp_no: request.body.insp_no });
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  app.patch('/api/inspections/:insp_no/routine', async (request, reply) => {
    try {
      const updated = await updateRoutine(request.params.insp_no, request.body);
      if (!updated) {
        return reply.code(404).send({ error: `Routine inspection ${request.params.insp_no} not found` });
      }
      return reply.code(200).send(updated);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  app.patch('/api/inspections/:insp_no/verify', async (request, reply) => {
    try {
      const updated = await updateVerify(request.params.insp_no, request.body);
      if (!updated) {
        return reply.code(404).send({ error: `Verification inspection ${request.params.insp_no} not found` });
      }
      return reply.code(200).send(updated);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  app.delete('/api/inspections/:insp_no', async (request, reply) => {
    try {
      const result = await deleteVisit(request.params.insp_no);
      if (!result) {
        return reply.code(404).send({ error: `Inspection ${request.params.insp_no} not found` });
      }
      return reply.code(200).send(result);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  // Corrections 

  app.post('/api/corrections', async (request, reply) => {
    try {
      const created = await createIssueUnderRoutine(request.body);
      return reply.code(201).send(created);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  app.get('/api/corrections', async (request, reply) => {
    const rows = await searchCorrections(request.query);
    return reply.code(200).send(rows);
  });

  app.get('/api/corrections/:act_no/verifications', async (request, reply) => {
    const history = await getVerificationHistory(request.params.act_no);
    if (!history) {
      return reply.code(404).send({ error: `Action ${request.params.act_no} not found` });
    }
    return reply.code(200).send(history);
  });

  app.delete('/api/corrections/:act_no', async (request, reply) => {
    try {
      const result = await deleteErroneousAction(request.params.act_no);
      if (!result) {
        return reply.code(404).send({ error: `Action ${request.params.act_no} not found` });
      }
      return reply.code(200).send(result);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });

  // Report 4
  app.get('/api/reports/routine-issues', async (request, reply) => {
    try {
      const report = await getReport4(request.query);
      return reply.code(200).send(report);
    } catch (err) {
      return reply.code(400).send({ error: err.message });
    }
  });
}