import { Schema, model, type Document } from 'mongoose';

export interface ISmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface ISetting {
  key: string;
  value: ISmtpSettings;
  updatedAt?: Date;
}

export interface ISettingDocument extends ISetting, Document {}

const settingSchema = new Schema<ISettingDocument>(
  {
    key: { type: String, required: true, unique: true },
    value: {
      host: { type: String, required: true },
      port: { type: Number, required: true },
      secure: { type: Boolean, default: false },
      user: { type: String, required: true },
      pass: { type: String, required: true },
      from: { type: String, required: true }
    }
  },
  { timestamps: true }
);

export const SettingModel = model<ISettingDocument>('Setting', settingSchema);
