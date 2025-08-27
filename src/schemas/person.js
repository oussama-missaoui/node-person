export const genderEnum = { type: 'string', enum: ['male', 'female'] };

const personBase = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    surname: { type: 'string' },
    age: { type: 'integer', minimum: 0 },
    gender: genderEnum,
    birthday: { type: 'string', format: 'date-time' },
    phone: { type: 'string' },
    email: { type: 'string', format: 'email' },
    contacts: {
      type: 'array',
      items: { type: 'integer' } // liste d'IDs de personnes (contacts)
    },
    created: { type: 'string', format: 'date-time' },
    modified: { type: 'string', format: 'date-time' }
  }
};

export const createBody = {
  ...personBase,
  required: ['name','surname','email'],
  additionalProperties: false
};

export const updateBody = {
  ...personBase,
  additionalProperties: false
};

export const personResponse = {
  ...personBase,
  properties: {
    ...personBase.properties,
    contacts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          surname: { type: 'string' },
          email: { type: 'string', format: 'email' }
        }
      }
    }
  }
};

export const listQuery = {
  type: 'object',
  properties: {
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
    offset: { type: 'integer', minimum: 0, default: 0 }
  }
};

export const listResponse = {
  type: 'object',
  properties: {
    total: { type: 'integer' },
    limit: { type: 'integer' },
    offset: { type: 'integer' },
    data: { type: 'array', items: personResponse }
  }
};
