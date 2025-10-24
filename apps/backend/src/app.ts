import cors from 'cors';
import express from 'express';
import 'express-async-errors';
import { authRouter } from './routes/auth.routes';
import { boardRouter } from './routes/boards.routes';
import { evaluationRouter } from './routes/evaluations.routes';
import { publicRouter } from './routes/public.routes';
import { settingsRouter } from './routes/settings.routes';
import { templateRouter } from './routes/templates.routes';
import { userRouter } from './routes/users.routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(
  cors({
    origin: (_origin, callback) => callback(null, true),
    credentials: true
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/templates', templateRouter);
app.use('/api/boards', boardRouter);
app.use('/api/evaluations', evaluationRouter);
app.use('/api/settings', settingsRouter);
app.use('/public', publicRouter);

app.use(errorHandler);

export default app;
