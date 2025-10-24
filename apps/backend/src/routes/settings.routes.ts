import { Router } from 'express';

import { getSmtpConfig, updateSmtpConfig } from '../controllers/settings.controller';
import { authenticate, requireRole } from '../middlewares/authenticate';

export const settingsRouter = Router();

settingsRouter.use(authenticate, requireRole('coordinator'));
settingsRouter.get('/smtp', getSmtpConfig);
settingsRouter.put('/smtp', updateSmtpConfig);
