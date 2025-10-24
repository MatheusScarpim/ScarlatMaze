import type { Request, Response } from 'express';
import { z } from 'zod';

import { BoardTemplateModel } from '../models/BoardTemplate';
import {
  AVATAR_ACCESSORIES,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_OUTFIT_COLORS,
  AVATAR_SKIN_TONES,
  DEFAULT_AVATAR,
  UserModel,
  type IUser
} from '../models/User';
import { createBoardForCollaborator } from '../services/boardService';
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

const avatarTraitsSchema = z
  .object({
    skinTone: z.enum(AVATAR_SKIN_TONES).optional(),
    hairColor: z.enum(AVATAR_HAIR_COLORS).optional(),
    hairStyle: z.enum(AVATAR_HAIR_STYLES).optional(),
    accessory: z.enum(AVATAR_ACCESSORIES).optional(),
    outfitColor: z.enum(AVATAR_OUTFIT_COLORS).optional()
  })
  .default({});

const createCollaboratorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().toLowerCase(),
  password: z.string().min(6),
  templateId: z.string().length(24, 'Invalid template id'),
  avatar: avatarTraitsSchema.optional()
});

const updateCollaboratorSchema = z
  .object({
    name: z.string().min(2).optional(),
    email: z.string().email().toLowerCase().optional(),
    password: z.string().min(6).optional(),
    avatar: avatarTraitsSchema.optional()
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'No updates provided' });

export const createCollaborator = async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can create collaborators');
  }

  const parsed = createCollaboratorSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const { templateId, password, avatar = {}, ...userData } = parsed.data;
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

  const collaborator = new UserModel({
    ...userData,
    role: 'collaborator',
    avatar: { ...DEFAULT_AVATAR, ...avatar }
  });
  collaborator.set('password', password);
  await collaborator.save();

  const coordinator = await UserModel.findById(req.user.id);
  if (!coordinator) {
    throw createHttpError(404, 'Coordinator not found');
  }

  const board = await createBoardForCollaborator({
    collaborator,
    coordinator,
    templateId: String(template._id)
  });

  res.status(201).json({
    collaborator,
    board
  });
};

export const updateCollaborator = async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'coordinator') {
    throw createHttpError(403, 'Only coordinators can update collaborators');
  }

  const parsed = updateCollaboratorSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const collaborator = await UserModel.findOne({
    _id: req.params.collaboratorId,
    role: 'collaborator'
  });

  if (!collaborator) {
    throw createHttpError(404, 'Collaborator not found');
  }

  const { email, name, password, avatar } = parsed.data;
  const collaboratorId = String(collaborator._id);

  if (email && email !== collaborator.email) {
    const emailConflict = await UserModel.find({ email, _id: { $ne: collaboratorId } })
      .select('_id')
      .limit(1)
      .lean<Pick<IUser, '_id'>>();
    if (emailConflict.length > 0) {
      throw createHttpError(409, 'Email already in use by another collaborator');
    }
    collaborator.email = email;
  }

  if (name) {
    collaborator.name = name;
  }

  if (avatar) {
    collaborator.set('avatar', {
      ...DEFAULT_AVATAR,
      ...avatar
    });
  }

  if (password) {
    collaborator.set('password', password);
  }

  await collaborator.save();

  res.json(collaborator.toJSON());
};
