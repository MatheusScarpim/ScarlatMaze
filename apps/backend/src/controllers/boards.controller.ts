import type { Request, Response } from 'express';
import { z } from 'zod';

import {
  BoardInstanceModel,
  StageInstanceModel,
  STAGE_STATUSES
} from '../models/BoardInstance';
import { createHttpError } from '../utils/httpError';

const stageStatusEnum = z.enum(STAGE_STATUSES);

const formatBoard = (board: Record<string, any>, stages: Record<string, any>[]) => ({
  ...board,
  stages: stages
    .filter((stage) => stage.boardInstanceId.toString() === board._id.toString())
    .map((stage) => ({
      ...stage,
      boardInstanceId: stage.boardInstanceId.toString(),
      id: stage._id.toString()
    }))
});

export const listBoards = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const boardFilter =
    req.user.role === 'coordinator'
      ? { coordinatorId: req.user.id }
      : { collaboratorId: req.user.id };

  const boards = await BoardInstanceModel.find(boardFilter)
    .populate('collaboratorId', 'name email avatar')
    .populate('coordinatorId', 'name email avatar')
    .populate('templateId', 'name description')
    .lean();

  const boardIds = boards.map((board) => board._id);

  const stages = await StageInstanceModel.find({ boardInstanceId: { $in: boardIds } })
    .sort({ order: 1 })
    .lean();

  const payload = boards.map((board) => formatBoard(board, stages));

  res.json(payload);
};

export const getBoard = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const board = await BoardInstanceModel.findById(req.params.id)
    .populate('collaboratorId', 'name email avatar')
    .populate('coordinatorId', 'name email avatar')
    .populate('templateId', 'name description')
    .lean();

  if (!board) {
    throw createHttpError(404, 'Board not found');
  }

  if (
    (req.user.role === 'coordinator' && board.coordinatorId?._id?.toString() !== req.user.id) ||
    (req.user.role === 'collaborator' && board.collaboratorId?._id?.toString() !== req.user.id)
  ) {
    throw createHttpError(403, 'Access denied');
  }

  const stages = await StageInstanceModel.find({ boardInstanceId: board._id })
    .sort({ order: 1 })
    .lean();

  res.json(formatBoard(board, stages));
};

const updateStageSchema = z
  .object({
    status: stageStatusEnum.optional(),
    deadlineAt: z.coerce.date().optional()
  })
  .refine((data) => !!data.status || !!data.deadlineAt, {
    message: 'Provide at least one field to update'
  });

export const updateStage = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const board = await BoardInstanceModel.findById(req.params.boardId).lean();

  if (!board) {
    throw createHttpError(404, 'Board not found');
  }

  const hasAccess =
    (req.user.role === 'coordinator' && board.coordinatorId.toString() === req.user.id) ||
    (req.user.role === 'collaborator' && board.collaboratorId.toString() === req.user.id);

  if (!hasAccess) {
    throw createHttpError(403, 'Access denied');
  }

  const parsed = updateStageSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const stage = await StageInstanceModel.findOneAndUpdate(
    { _id: req.params.stageId, boardInstanceId: board._id },
    { $set: parsed.data },
    { new: true }
  );

  if (!stage) {
    throw createHttpError(404, 'Stage not found');
  }

  res.json(stage);
};
