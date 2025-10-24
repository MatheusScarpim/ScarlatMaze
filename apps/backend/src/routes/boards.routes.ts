import { Router } from 'express';

import { getBoard, listBoards, updateStage } from '../controllers/boards.controller';
import { authenticate } from '../middlewares/authenticate';

export const boardRouter = Router();

boardRouter.use(authenticate);
boardRouter.get('/', listBoards);
boardRouter.get('/:id', getBoard);
boardRouter.patch('/:boardId/stages/:stageId', updateStage);
