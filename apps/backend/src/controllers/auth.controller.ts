import type { Request, Response } from 'express';
import { z } from 'zod';

import { UserModel, USER_ROLES } from '../models/User';
import { signJwt } from '../utils/jwt';
import { createHttpError } from '../utils/httpError';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().toLowerCase(),
  password: z.string().min(6),
  role: z.enum(USER_ROLES).default('coordinator')
});

export const register = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const { email, password, ...rest } = parsed.data;

  const existing = await UserModel.findOne({ email });
  if (existing) {
    throw createHttpError(409, 'User already exists');
  }

  const user = new UserModel({ ...rest, email });
  user.set('password', password);
  await user.save();

  const token = signJwt({
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role
  });

  res.status(201).json({ token, user });
};

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(6)
});

export const login = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    throw createHttpError(400, 'Invalid credentials', parsed.error.flatten());
  }

  const { email, password } = parsed.data;
  const user = await UserModel.findOne({ email });

  if (!user) {
    throw createHttpError(401, 'Invalid credentials');
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw createHttpError(401, 'Invalid credentials');
  }

  const token = signJwt({
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role
  });

  res.json({ token, user });
};
