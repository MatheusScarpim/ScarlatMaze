import type { Request, Response } from 'express';
import { z } from 'zod';

import { getSmtpSettings, updateSmtpSettings } from '../services/settingsService';
import { createHttpError } from '../utils/httpError';

const smtpSchema = z.object({
  host: z.string().min(1),
  port: z.number().int().min(1),
  secure: z.boolean(),
  user: z.string().min(1),
  pass: z.string().min(1),
  from: z.string().email()
});

export const getSmtpConfig = async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can access SMTP settings');
  }

  const settings = await getSmtpSettings();
  res.json({
    ...settings,
    maskedPass: settings.pass ? '********' : ''
  });
};

export const updateSmtpConfig = async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can update SMTP settings');
  }

  const parsed = smtpSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  await updateSmtpSettings(parsed.data);
  res.status(204).send();
};
