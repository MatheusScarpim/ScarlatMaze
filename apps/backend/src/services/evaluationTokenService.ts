import { addHours } from 'date-fns';
import mongoose from 'mongoose';

import env from '../config/env';
import { EvaluationTokenModel } from '../models/EvaluationToken';
import { generateToken } from '../utils/token';

export const createEvaluationTokens = async (params: {
  boardInstanceId: mongoose.Types.ObjectId;
  stageInstanceId: mongoose.Types.ObjectId;
  ratings?: number[];
}) => {
  const ratings = params.ratings ?? [1, 2, 3, 4, 5];
  const expiresAt = addHours(new Date(), env.evaluationTokenTtlHours);

  const documents = ratings.map((rating) => ({
    token: generateToken(16),
    boardInstanceId: params.boardInstanceId,
    stageInstanceId: params.stageInstanceId,
    rating,
    expiresAt
  }));

  return EvaluationTokenModel.insertMany(documents, { ordered: true });
};

export const findEvaluationToken = async (token: string) => {
  return EvaluationTokenModel.findOne({ token });
};

export const markTokenAsUsed = async (tokenId: mongoose.Types.ObjectId) => {
  await EvaluationTokenModel.updateOne({ _id: tokenId }, { $set: { usedAt: new Date() } });
};
