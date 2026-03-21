import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import router from './routes/index.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientOrigin,
    }),
  );
  app.use(express.json());
  app.use(morgan('dev'));

  app.use('/api', router);
  app.use(errorHandler);

  return app;
}
