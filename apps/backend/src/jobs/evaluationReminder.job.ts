import cron from 'node-cron';

import { sendEvaluationEmail } from '../services/emailService';
import { createEvaluationTokens } from '../services/evaluationTokenService';
import { BoardInstanceModel, StageInstanceModel } from '../models/BoardInstance';
import { UserModel } from '../models/User';
import { EvaluationTokenModel } from '../models/EvaluationToken';
import { logger } from '../utils/logger';

const CRON_EXPRESSION = '0 * * * *'; // every hour

export const runEvaluationReminder = async () => {
  const now = new Date();

  const stages = await StageInstanceModel.find({
    requiresEvaluation: true,
    deadlineAt: { $lte: now },
    status: { $in: ['pending', 'in_progress'] }
  }).sort({ deadlineAt: 1 });

  if (!stages.length) {
    return;
  }

  for (const stage of stages) {
    try {
      const board = await BoardInstanceModel.findById(stage.boardInstanceId);

      if (!board) {
        logger.warn('Board not found for stage', { stageId: stage._id.toString() });
        continue;
      }

      const [coordinator, collaborator] = await Promise.all([
        UserModel.findById(board.coordinatorId),
        UserModel.findById(board.collaboratorId)
      ]);

      if (!coordinator || !collaborator) {
        logger.warn('Missing coordinator or collaborator for board', {
          boardId: board._id.toString()
        });
        continue;
      }

      await EvaluationTokenModel.deleteMany({
        stageInstanceId: stage._id,
        usedAt: { $exists: false }
      });

      const tokens = await createEvaluationTokens({
        boardInstanceId: board._id,
        stageInstanceId: stage._id
      });

      await sendEvaluationEmail({
        coordinatorEmail: coordinator.email,
        collaboratorName: collaborator.name,
        boardInstanceId: board._id.toString(),
        stageInstanceId: stage._id.toString(),
        stage,
        tokens: tokens.map((token) => ({
          rating: token.rating,
          token: token.token
        }))
      });

      await StageInstanceModel.updateOne(
        { _id: stage._id },
        { $set: { status: 'expired', updatedAt: new Date() } }
      );

      logger.info('Evaluation reminder sent', {
        stageId: stage._id.toString(),
        coordinator: coordinator.email
      });
    } catch (error) {
      logger.error('Failed to process evaluation reminder', {
        stageId: stage._id.toString(),
        error
      });
    }
  }
};

export const scheduleEvaluationReminder = () => {
  logger.info('Scheduling evaluation reminder job', { cron: CRON_EXPRESSION });

  cron.schedule(CRON_EXPRESSION, () => {
    runEvaluationReminder().catch((error) => {
      logger.error('Evaluation reminder job crashed', { error });
    });
  });
};
