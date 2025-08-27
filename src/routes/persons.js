import { prisma } from '../db.js';
import { createBody, updateBody, personResponse, listQuery, listResponse } from '../schemas/person.js';

export default async function personsRoutes(fastify) {
  fastify.post('/persons', {
    schema: { body: createBody, response: { 201: personResponse } }
  }, async (req, reply) => {
    const { contacts = [], ...data } = req.body;

    const created = await prisma.person.create({
      data: {
        ...data,
        contacts: { connect: contacts.map(id => ({ id })) }
      },
      include: { contacts: { select: { id: true, name: true, surname: true, email: true } } }
    });

    reply.code(201).send(created);
  });

  fastify.get('/persons/:id', {
    schema: { response: { 200: personResponse } }
  }, async (req, reply) => {
    const id = Number(req.params.id);
    const person = await prisma.person.findUnique({
      where: { id },
      include: { contacts: { select: { id: true, name: true, surname: true, email: true } } }
    });
    if (!person) return reply.notFound('Person not found');
    reply.send(person);
  });

  fastify.patch('/persons/:id', {
    schema: { body: updateBody, response: { 200: personResponse } }
  }, async (req, reply) => {
    const id = Number(req.params.id);
    const { contacts, ...data } = req.body;
    const updateData = { ...data };
    if (Array.isArray(contacts)) {
      updateData.contacts = { set: contacts.map(cid => ({ id: cid })) };
    }

    const updated = await prisma.person.update({
      where: { id },
      data: updateData,
      include: { contacts: { select: { id: true, name: true, surname: true, email: true } } }
    });

    reply.send(updated);
  });
  fastify.put('/persons/:id', {
    schema: { body: createBody, response: { 200: personResponse } }
  }, async (req, reply) => {
    const id = Number(req.params.id);
    const { contacts = [], ...data } = req.body;

    const updated = await prisma.person.update({
      where: { id },
      data: {
        ...data,
        contacts: { set: contacts.map(cid => ({ id: cid })) }
      },
      include: { contacts: { select: { id: true, name: true, surname: true, email: true } } }
    });

    reply.send(updated);
  });

  fastify.delete('/persons/:id', async (req, reply) => {
    const id = Number(req.params.id);
    await prisma.person.delete({ where: { id } });
    reply.code(204).send();
  });

  fastify.get('/persons', {
    schema: { querystring: listQuery, response: { 200: listResponse } }
  }, async (req, reply) => {
    const { limit = 10, offset = 0 } = req.query;

    const [ total, data ] = await Promise.all([
      prisma.person.count(),
      prisma.person.findMany({
        orderBy: { email: 'asc' },
        skip: offset,
        take: limit,
        include: { contacts: { select: { id: true, name: true, surname: true, email: true } } }
      })
    ]);

    reply.header('Cache-Control', 'public, max-age=30');
    reply.send({ total, limit, offset, data });
  });
}
