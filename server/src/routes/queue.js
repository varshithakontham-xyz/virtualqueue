import { Router } from 'express';
import mongoose from 'mongoose';
import { Token, Counter } from '../models.js';
import { requireRole } from '../auth.js';
import { SERVICES, findService, today, estimateTime, validateJoin, fail } from '../rules.js';

export const queueRoutes = Router();
const user = requireRole('user');

async function describe(t) {
  const service = findService(t.serviceId);
  let ahead = 0;
  if (t.status === 'waiting') {
    ahead = await Token.countDocuments({
      serviceId: t.serviceId, day: t.day, active: true,
      $or: [
        { status: 'serving' },
        ...(t.priority ? [] : [{ status: 'waiting', priority: true }]),
        { status: 'waiting', priority: t.priority, number: { $lt: t.number } },
      ],
    });
  }
  return {
    id: t.id, number: t.number, status: t.status, priority: t.priority, ahead,
    service: service.name, desk: service.desk, appointmentAt: t.appointmentAt,
    estimatedAt: estimateTime(ahead, service.minutes),
  };
}

queueRoutes.get('/services', (req, res) => res.json(SERVICES));

queueRoutes.get('/display/:serviceId', async (req, res) => {
  const tokens = await Token.find({ serviceId: req.params.serviceId, day: today(), active: true })
    .sort({ priority: -1, number: 1 });
  res.json({
    serving: tokens.find((t) => t.status === 'serving')?.number ?? null,
    next: tokens.filter((t) => t.status === 'waiting').slice(0, 5).map((t) => t.number),
  });
});

queueRoutes.post('/tokens', user, async (req, res) => {
  const error = validateJoin(req.body);
  if (error) throw fail(400, error);
  const { serviceId, priority, utr } = req.body;
  const day = today();
  if (await Token.exists({ user: req.user.id, serviceId, day, active: true }))
    throw fail(409, 'You are already in this queue.');
  const counter = await Counter.findByIdAndUpdate(`${serviceId}:${day}`, { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' });
  const token = await Token.create({
    user: req.user.id, serviceId, day, number: counter.seq,
    priority: Boolean(priority), utr: priority ? utr : undefined,
  });
  res.status(201).json(await describe(token));
});

queueRoutes.get('/tokens/mine', user, async (req, res) => {
  const tokens = await Token.find({ user: req.user.id, day: today() }).sort('-createdAt');
  res.json(await Promise.all(tokens.map(describe)));
});

queueRoutes.patch('/tokens/:id/cancel', user, async (req, res) => {
  const token = mongoose.isValidObjectId(req.params.id) && await Token.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id, status: 'waiting' },
    { status: 'cancelled', active: false }, { returnDocument: 'after' });
  if (!token) throw fail(409, 'Only your waiting token can be cancelled.');
  res.json(await describe(token));
});
