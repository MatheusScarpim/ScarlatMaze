import { Schema, model, type Document, Types } from 'mongoose';

export interface IStageTemplate {
  order: number;
  title: string;
  description?: string;
  deadlineHours: number;
  requiresEvaluation: boolean;
}

export interface IBoardTemplate {
  name: string;
  description?: string;
  coordinatorId: Types.ObjectId;
  stages: IStageTemplate[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBoardTemplateDocument extends IBoardTemplate, Document {}

const stageTemplateSchema = new Schema<IStageTemplate>(
  {
    order: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    deadlineHours: { type: Number, required: true, min: 1 },
    requiresEvaluation: { type: Boolean, default: false }
  },
  { _id: false }
);

const boardTemplateSchema = new Schema<IBoardTemplateDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    coordinatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    stages: {
      type: [stageTemplateSchema],
      validate: {
        validator(value: IStageTemplate[]) {
          return value.length > 0;
        },
        message: 'At least one stage must be provided'
      }
    }
  },
  { timestamps: true }
);

boardTemplateSchema.index({ coordinatorId: 1, name: 1 }, { unique: true });

export const BoardTemplateModel = model<IBoardTemplateDocument>('BoardTemplate', boardTemplateSchema);
