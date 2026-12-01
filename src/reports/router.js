import { getReport1, getReport2, getReport3, getReport4 } from './service.js';

import { awardReportColumns, contractorReportColumns, correctionReportColumns, progressReportColumns } from '../config/columns.js';
import { awardReportFilters, contractorReportFilters, correctionReportFilters, progressReportFilters } from '../config/filters.js';

export async function reportRoutes(app) {
  // GET: list projects with filters
  app.get('/api/reports/1', async (request, reply) => {
    const rows = await getReport1(request.query);

    const response = {
      header: {
        title: 'Project Contract Awards',
        description: 'Approved projects with the contracts awarded in the selected period.',
        key: 'project_no',
        editable: false,

        emptyMessage:
          'No approved projects matched your filters. Check that the award date range is ' +
          'correct, that projects were approved on or before the end date, and whether the ' +
          'minimum award count is excluding projects with fewer awards (set it to 0 to ' +
          'include approved projects with no awards in the period).',

        columns: awardReportColumns,
        fields: [],
        filters: awardReportFilters,
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/reports/2', async (request, reply) => {
    const rows = await getReport2(request.query);

    const response = {
      header: {
        title: 'Contractor Award Summary',
        description: 'Contractors and their awarded contracts within the selected period, including project counts and total awarded amounts.',
        key: 'Contractor_Reference',
        editable: false,

        emptyMessage:
          'No contractors matched your filters. Check the award date range, registration date, ' +
          'contractor, municipality, and minimum contract count.',

        columns: contractorReportColumns,
        fields: [],
        filters: contractorReportFilters
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/reports/3', async (request, reply) => {
    const rows = await getReport3(request.query);

    const response = {
      header: {
        title: 'Project Progress Reports',
        description: 'Progress reports submitted within the selected period, including planned and actual accomplishment percentages.',
        key: null,
        editable: false,

        emptyMessage:
          'No progress reports matched your filters. Check the submission date range, ' +
          'contract, project, contractor, and percentage ranges.',

        columns: progressReportColumns,
        fields: [],
        filters: progressReportFilters,
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

  app.get('/api/reports/4', async (request, reply) => {
    const rows = await getReport4(request.query);

    const response = {
      header: {
        title: 'Contractor Registration & Awards',
        description: 'Approved projects with the contracts awarded in the selected period.',
        key: 'project_no',
        editable: false,

        emptyMessage:
          'No approved projects matched your filters. Check that the award date range is ' +
          'correct, that projects were approved on or before the end date, and whether the ' +
          'minimum award count is excluding projects with fewer awards (set it to 0 to ' +
          'include approved projects with no awards in the period).',

        columns: correctionReportColumns,
        fields: [],
        filters: correctionReportFilters,
      },
      body: rows
    };

    return reply.code(200).send(response);
  });

}
