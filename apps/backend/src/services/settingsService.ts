import env from '../config/env';
import { SettingModel, type ISmtpSettings } from '../models/Setting';

const SMTP_KEY = 'smtp';

export const getSmtpSettings = async (): Promise<ISmtpSettings> => {
  const setting = await SettingModel.findOne({ key: SMTP_KEY }).lean();

  if (setting?.value) {
    return setting.value;
  }

  return {
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    user: env.smtp.user,
    pass: env.smtp.pass,
    from: env.smtp.from
  };
};

export const updateSmtpSettings = async (settings: ISmtpSettings) => {
  await SettingModel.findOneAndUpdate(
    { key: SMTP_KEY },
    { $set: { value: settings } },
    { upsert: true, new: true }
  );
};
