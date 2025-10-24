import { Schema, model, type Document, Types } from 'mongoose';

export const STAGE_STATUSES = ['pending', 'in_progress', 'done', 'expired'] as const;
export type StageStatus = (typeof STAGE_STATUSES)[number];

export interface IBoardInstance {
  collaboratorId: Types.ObjectId;
  coordinatorId: Types.ObjectId;
  templateId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBoardInstanceDocument extends IBoardInstance, Document {}

const boardInstanceSchema = new Schema<IBoardInstanceDocument>(
  {
    collaboratorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coordinatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    templateId: { type: Schema.Types.ObjectId, ref: 'BoardTemplate', required: true }
  },
  { timestamps: true }
);

boardInstanceSchema.index({ collaboratorId: 1, templateId: 1 }, { unique: true });

export const BoardInstanceModel = model<IBoardInstanceDocument>('BoardInstance', boardInstanceSchema);

export interface IStageInstance {
  boardInstanceId: Types.ObjectId;
  order: number;
  title: string;
  description?: string;
  deadlineAt: Date;
  status: StageStatus;
  requiresEvaluation: boolean;
  rating?: number;
  evaluatedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IStageInstanceDocument extends IStageInstance, Document {}

const stageInstanceSchema = new Schema<IStageInstanceDocument>(
  {
    boardInstanceId: { type: Schema.Types.ObjectId, ref: 'BoardInstance', required: true },
    order: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    deadlineAt: { type: Date, required: true },
    status: { type: String, enum: STAGE_STATUSES, default: 'pending', required: true },
    requiresEvaluation: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
    evaluatedAt: { type: Date }
  },
  { timestamps: true }
);

stageInstanceSchema.index(
  { boardInstanceId: 1, order: 1 },
  { unique: true, name: 'stage_order_unique_per_board' }
);

stageInstanceSchema.index(
  { deadlineAt: 1, requiresEvaluation: 1, status: 1 },
  { name: 'evaluation_deadline_lookup' }
);

export const StageInstanceModel = model<IStageInstanceDocument>('StageInstance', stageInstanceSchema);
