import env from './config/env';
import { connectDatabase } from './config/database';
import app from './app';
import { logger } from './utils/logger';
import { scheduleEvaluationReminder } from './jobs/evaluationReminder.job';

const start = async () => {
  try {
    await connectDatabase();
    scheduleEvaluationReminder();

    app.listen(env.port, () => {
      logger.info(`API listening on port ${env.port}`);
    });
  } catch (error) {
    logger.error('Failed to start application', { error });
    process.exit(1);
  }
};

void start();
