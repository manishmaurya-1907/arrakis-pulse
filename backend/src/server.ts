import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import apiRoutes from './routes';
import { attachOptionalUser } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { store } from './services/dataStore';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(attachOptionalUser);

app.get('/', (_req, res) => {
  res.json({
    name: 'ARRAKIS PULSE – The Spice & Sand Protocol API',
    status: 'operational',
    docs: '/api/health',
  });
});

app.use('/api', apiRoutes);
app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(
    `Server listening on http://localhost:${env.port} (storage=${store.getStorageMode()})`
  );
});
