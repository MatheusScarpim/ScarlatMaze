import { Router } from 'express';

import {
  createTemplate,
  deleteTemplate,
  getTemplate,
  listTemplates,
  updateTemplate
} from '../controllers/templates.controller';
import { authenticate, requireRole } from '../middlewares/authenticate';

export const templateRouter = Router();

templateRouter.use(authenticate, requireRole('coordinator'));
templateRouter.get('/', listTemplates);
templateRouter.post('/', createTemplate);
templateRouter.get('/:id', getTemplate);
templateRouter.put('/:id', updateTemplate);
templateRouter.delete('/:id', deleteTemplate);
