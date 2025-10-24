import { Router } from 'express';

import { createCollaborator, listUsers } from '../controllers/users.controller';
import { authenticate, requireRole } from '../middlewares/authenticate';

export const userRouter = Router();

userRouter.use(authenticate);
userRouter.get('/', listUsers);
userRouter.post('/collaborators', requireRole('coordinator'), createCollaborator);
