import { Router } from 'express';

import { listEvaluations } from '../controllers/evaluations.controller';
import { authenticate, requireRole } from '../middlewares/authenticate';

export const evaluationRouter = Router();

evaluationRouter.use(authenticate, requireRole('coordinator'));
evaluationRouter.get('/', listEvaluations);
