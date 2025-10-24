import { Schema, model, type Document, Types } from 'mongoose';

export interface IEvaluationToken {
  token: string;
  boardInstanceId: Types.ObjectId;
  stageInstanceId: Types.ObjectId;
  rating: number;
  expiresAt: Date;
  usedAt?: Date;
  createdAt?: Date;
}

export interface IEvaluationTokenDocument extends IEvaluationToken, Document {}

const evaluationTokenSchema = new Schema<IEvaluationTokenDocument>(
  {
    token: { type: String, required: true, unique: true, index: true },
    boardInstanceId: { type: Schema.Types.ObjectId, ref: 'BoardInstance', required: true },
    stageInstanceId: { type: Schema.Types.ObjectId, ref: 'StageInstance', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

evaluationTokenSchema.index({ stageInstanceId: 1, rating: 1 });

export const EvaluationTokenModel = model<IEvaluationTokenDocument>(
  'EvaluationToken',
  evaluationTokenSchema
);
