import { Router } from 'express';

import { submitEvaluation } from '../controllers/public.controller';

export const publicRouter = Router();

publicRouter.post('/evaluations/:token', submitEvaluation);
