// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/


// change later
export const validateProject = {
  body: {
    type: 'object',
    required: ['projectName'],
    properties: {
      projectName: {
        type: 'string',
        minLength: 1
      }
    }
  }
}

/****************
 *   PROJECTS   *
 ****************/
const types = ["Drainage", "Riverbank", "Dike", "Dredging"]
const pStats = ["Approved", "Ongoing", "Suspended", "Completed", "Cancelled"]
export const validProject = {
  body: {
    type: 'object',
    required: [
      'proj_no', 'projname', 'worktype', 'scope', 
      'full_location', 'apprdate', 'budget', 'projstat'
    ],
    properties: {
      proj_no: {
        type: 'string',
        minLength: 12
      },
      projname: {
        type: 'string',
        minLength: 1
      },
      worktype: {
        type: 'string',
        enum: types,
        minLength: 1
      },
      scope: {
        type: 'string',
        minLength: 1
      },
      full_location: {
        type: 'object',
        required: ['location', 'muncode', 'provcode'],
        properties: {
          location: {
            type: 'string',
            minLength: 1
          },
          muncode: {
            type: 'string',
            minLength: 1
          },
          provcode: {
            type: 'string',
            minLength: 1
          }
        }
      },
      apprdate: {
        type: 'string',
        format: 'date',
        minLength: 10
      },
      budget: {
        type: 'number',
        minimum: 1
      },
      projstat: {
        type: 'string',
        enum: pStats
      }
    }
  }
}