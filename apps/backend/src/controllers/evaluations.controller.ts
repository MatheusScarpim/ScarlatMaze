import type { Request, Response } from 'express';

import { BoardInstanceModel, StageInstanceModel } from '../models/BoardInstance';
import { UserModel } from '../models/User';
import { createHttpError } from '../utils/httpError';

export const listEvaluations = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  if (req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can access evaluations');
  }

  const boards = await BoardInstanceModel.find({ coordinatorId: req.user.id })
    .select('_id collaboratorId createdAt')
    .lean();

  const boardIds = boards.map((board) => board._id);
  if (!boardIds.length) {
    return res.json([]);
  }

  const collaborators = await UserModel.find({
    _id: { $in: boards.map((board) => board.collaboratorId) }
  })
    .select('name email avatar')
    .lean();

  const collaboratorMap = new Map(
    collaborators.map((collaborator) => [collaborator._id.toString(), collaborator])
  );

  const stages = await StageInstanceModel.find({
    boardInstanceId: { $in: boardIds },
    rating: { $exists: true }
  })
    .sort({ evaluatedAt: -1 })
    .lean();

  const payload = stages.map((stage) => {
    const board = boards.find((b) => b._id.toString() === stage.boardInstanceId.toString());
    const collaborator = board
      ? collaboratorMap.get(board.collaboratorId.toString())
      : undefined;

    return {
      id: stage._id.toString(),
      boardInstanceId: stage.boardInstanceId.toString(),
      title: stage.title,
      rating: stage.rating,
      evaluatedAt: stage.evaluatedAt,
      collaborator: collaborator
        ? {
          id: board?.collaboratorId.toString(),
          name: collaborator.name,
          email: collaborator.email,
          avatar: collaborator.avatar
        }
        : undefined
    };
  });

  res.json(payload);
};
