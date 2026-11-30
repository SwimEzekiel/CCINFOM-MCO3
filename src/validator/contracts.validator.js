const cStat = ['A', 'C', 'O', 'S', 'T']

const validContract = {
    type: 'object',
    required: ['con_no', 'proj_no', 'cont_no', 'awarddt', 'startdt', 'endplan', 'amount', 'siteeng', 'constat'],
    properties: {
        con_no: {
            type: 'string',
            minLength: 12
        },
        proj_no: {
            type: 'string',
            minLength: 12
        },
        cont_no: {
            type: 'string',
            minLength: 6
        },
        awarddt: {
            type: 'string',
            format: 'date',
            minLength: 1
        },
        startdt: {
            type: 'string',
            format: 'date',
            minLength: 1
        }, 
        endplan: {
            type: 'string',
            format: 'date',
            minLength: 1
        },
        amount: {
            type: 'number',
            minimum: 1
        },
        endact: {
            type: 'string',
            format: 'date',
        },
        siteeng: {
            type: 'string',
            minLength: 1
        },
        constat: {
            type: 'string',
            enum: cStat
        }
    }
}