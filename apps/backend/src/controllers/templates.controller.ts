import type { Request, Response } from 'express';
import { z } from 'zod';

import { BoardTemplateModel } from '../models/BoardTemplate';
import { createHttpError } from '../utils/httpError';

const stageSchema = z
  .object({
    order: z.number().int().min(1),
    title: z.string().min(2),
    description: z.string().optional(),
    deadlineHours: z.number().int().min(1),
    requiresEvaluation: z.boolean()
  })
  .strict();

const templateSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  stages: z.array(stageSchema).min(1)
});

const validateStagesOrder = (stages: Array<{ order: number }>) => {
  const orders = stages.map((stage) => stage.order);
  const uniqueOrders = new Set(orders);
  return uniqueOrders.size === orders.length;
};

export const listTemplates = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const templates = await BoardTemplateModel.find({ coordinatorId: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  res.json(templates);
};

export const getTemplate = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const template = await BoardTemplateModel.findOne({
    _id: req.params.id,
    coordinatorId: req.user.id
  }).lean();

  if (!template) {
    throw createHttpError(404, 'Template not found');
  }

  res.json(template);
};

export const createTemplate = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const parsed = templateSchema.safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  const { stages } = parsed.data;
  if (!validateStagesOrder(stages)) {
    throw createHttpError(400, 'Stage orders must be unique');
  }

  const template = await BoardTemplateModel.create({
    ...parsed.data,
    coordinatorId: req.user.id
  });

  res.status(201).json(template);
};

export const updateTemplate = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const parsed = templateSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    throw createHttpError(400, 'Invalid payload', parsed.error.flatten());
  }

  if (parsed.data.stages && !validateStagesOrder(parsed.data.stages)) {
    throw createHttpError(400, 'Stage orders must be unique');
  }

  const template = await BoardTemplateModel.findOneAndUpdate(
    { _id: req.params.id, coordinatorId: req.user.id },
    { $set: parsed.data },
    { new: true }
  );

  if (!template) {
    throw createHttpError(404, 'Template not found');
  }

  res.json(template);
};

export const deleteTemplate = async (req: Request, res: Response) => {
  if (!req.user) {
    throw createHttpError(401, 'Authentication required');
  }

  const template = await BoardTemplateModel.findOneAndDelete({
    _id: req.params.id,
    coordinatorId: req.user.id
  });

  if (!template) {
    throw createHttpError(404, 'Template not found');
  }

  res.status(204).send();
};
