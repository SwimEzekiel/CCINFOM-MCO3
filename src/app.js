import dotenv from 'dotenv';``
import path from 'path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

// routes

import { viewRoutes } from './routes/view.router.js';
import { apiRoutes, projRoutes, contractRoutes } from './routes/api.router.js';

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
app.register(apiRoutes);
app.register(projRoutes)
app.register(contractRoutes)

// server start

async function start() {
	try {
		await app.listen({ port: process.env.PORT })
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
}
start();
