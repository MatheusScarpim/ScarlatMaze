import type { Request, Response } from 'express';
import { z } from 'zod';

import { createBoardForCollaborator } from '../services/boardService';
import { BoardTemplateModel } from '../models/BoardTemplate';
import { UserModel } from '../models/User';
import { createHttpError } from '../utils/httpError';

export const listUsers = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const querySchema = z.object({
    role: z.enum(['coordinator', 'collaborator']).optional()
  });

  const parsed = querySchema.safeParse(req.query);

  if (!parsed.success) {
    throw createHttpError(400, 'Invalid filters', parsed.error.flatten());
  }

  const baseFilter =
    req.user.role === 'coordinator'
      ? parsed.data.role
        ? { role: parsed.data.role }
        : {}
      : { _id: req.user.id };

  const users = await UserModel.find(baseFilter).select('-passwordHash').lean();
  res.json(users);
};

const createCollaboratorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().toLowerCase(),
  password: z.string().min(6),
  templateId: z.string().length(24, 'Invalid template id')
});

export const createCollaborator = async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can create collaborators');
  }

  const parsed = createCollaboratorSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const { templateId, password, ...userData } = parsed.data;
  const existing = await UserModel.findOne({ email: userData.email });

  if (existing) {
    throw createHttpError(409, 'Collaborator already exists');
  }

  const template = await BoardTemplateModel.findOne({
    _id: templateId,
    coordinatorId: req.user.id
  });

  if (!template) {
    throw createHttpError(404, 'Template not found for coordinator');
  }

  const collaborator = new UserModel({ ...userData, role: 'collaborator' });
  collaborator.set('password', password);
  await collaborator.save();

  const coordinator = await UserModel.findById(req.user.id);
  if (!coordinator) {
    throw createHttpError(404, 'Coordinator not found');
  }

  const board = await createBoardForCollaborator({
    collaborator,
    coordinator,
    templateId: template._id.toString()
  });

  res.status(201).json({
    collaborator,
    board
  });
};
