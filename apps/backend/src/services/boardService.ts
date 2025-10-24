import { addHours } from 'date-fns';

import { BoardInstanceModel, StageInstanceModel, type StageStatus } from '../models/BoardInstance';
import { BoardTemplateModel } from '../models/BoardTemplate';
import type { IUserDocument } from '../models/User';
import { logger } from '../utils/logger';

export const createBoardForCollaborator = async (params: {
  collaborator: IUserDocument;
  coordinator: IUserDocument;
  templateId: string;
}) => {
  const template = await BoardTemplateModel.findById(params.templateId);

  if (!template) {
    throw Object.assign(new Error('Board template not found'), { status: 404 });
  }

  try {
    const board = await BoardInstanceModel.create({
      collaboratorId: params.collaborator._id,
      coordinatorId: params.coordinator._id,
      templateId: template._id
    });

    let deadlineCursor = board.createdAt ?? new Date();

    const stageDocuments = template.stages.map((stage) => {
      deadlineCursor = addHours(deadlineCursor, stage.deadlineHours);

      return {
        boardInstanceId: board._id,
        order: stage.order,
        title: stage.title,
        description: stage.description,
        deadlineAt: deadlineCursor,
        status: 'pending' as StageStatus,
        requiresEvaluation: stage.requiresEvaluation
      };
    });

    await StageInstanceModel.insertMany(stageDocuments);

    return board;
  } catch (error) {
    logger.error('Failed to create board instance', { error });
    throw error;
  }
};

export const getBoardWithStages = (boardId: string) => {
  return BoardInstanceModel.findById(boardId)
    .populate('collaboratorId', 'name email role avatar')
    .populate('coordinatorId', 'name email role avatar')
    .populate('templateId')
    .lean()
    .exec();
};
