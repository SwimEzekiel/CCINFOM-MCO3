import dotenv from 'dotenv';``
import path from 'path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

// routes

import { projectRoutes } from './projects/router.js';
import { contractorRoutes } from './contractors/router.js';
import { contractRoutes } from './contracts/router.js';
import { progressRoutes } from './progress/router.js';
import { inspectionRoutes } from './inspections/router.js';
import { correctionRoutes } from './corrections/router.js';
import { lookupRoutes } from './utils/lookups.js';

import { reportRoutes } from './reports/router.js'

// config

dotenv.config();

const envToLogger = {
  development: {
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
  production: true,
  test: false,
}
const app = Fastify({
	logger: envToLogger.development ?? true
});

// register static

app.register(fastifyStatic, {
  root: path.join(import.meta.dirname, '..', 'public'),
  prefix: '/'
});

// register routes

// app.register(viewRoutes);
await app.register(projectRoutes);
await app.register(contractorRoutes);
await app.register(contractRoutes);
await app.register(progressRoutes);
await app.register(inspectionRoutes);
await app.register(correctionRoutes);
await app.register(lookupRoutes);
await app.register(reportRoutes);

// server start

async function start() {
	try {
    await app.listen({ port: process.env.PORT });
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
}
start();
