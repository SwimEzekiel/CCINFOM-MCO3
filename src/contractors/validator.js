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
