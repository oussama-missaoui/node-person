import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import caching from '@fastify/caching';
import dotenv from 'dotenv';
import personsRoutes from './routes/persons.js';
import { closeDb } from './db.js';

dotenv.config();

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty' }
  }
});

await app.register(cors, { origin: true });
await app.register(sensible);
await app.register(caching, { privacy: 'public' });

app.get('/health', async () => ({ ok: true }));

await app.register(personsRoutes);

const closeSignals = ['SIGINT', 'SIGTERM'];
closeSignals.forEach(sig => {
  process.on(sig, async () => {
    app.log.info(`Received ${sig}, shutting down...`);
    await app.close();
    await closeDb();
    process.exit(0);
  });
});

const port = Number(process.env.PORT || 3000);
app.listen({ port, host: '0.0.0.0' })
  .then(() => app.log.info(`API listening on http://localhost:${port}`))
  .catch(async (err) => {
    app.log.error(err);
    await closeDb();
    process.exit(1);
  });
