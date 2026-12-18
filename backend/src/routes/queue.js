import { Router } from 'express';
import mongoose from 'mongoose';
import { Token, Counter, ServiceConfig } from '../models.js';
import { requireRole } from '../auth.js';
import { SERVICES, findService, today, estimateTime, arrivalRecommendation, travelBufferMinutes, validateJoin, fail } from '../rules.js';

export const queueRoutes = Router();
const user = requireRole('user');

async function describe(t) {
  const base = findService(t.serviceId);
  const config = await ServiceConfig.findOne({ serviceId: t.serviceId }).lean();
  const service = { ...base, ...config };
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
  const serving = await Token.findOne({ serviceId: t.serviceId, day: t.day, active: true, status: 'serving' }).select('number').lean();
  return {
    id: t.id, number: t.number, status: t.status, priority: t.priority, ahead,
    servingToken: serving?.number ?? null,
    progress: t.status === 'serving' || ['done', 'cancelled', 'skipped'].includes(t.status) ? 100 :
      Number.isFinite(t.initialAhead) && t.initialAhead > 0 ? Math.round(Math.max(0, Math.min(1, (t.initialAhead - ahead) / t.initialAhead)) * 100) : null,
    service: service.name, desk: service.desk, appointmentAt: t.appointmentAt,
    estimatedAt: estimateTime(ahead, service.minutes),
    recommendedArrivalAt: arrivalRecommendation(ahead, service.minutes), travelBufferMinutes,
  };
}

queueRoutes.get('/services', async (req, res) => {
  const day = today();
  const rows = await Token.aggregate([
    { $match: { day, active: true, status: { $in: ['waiting', 'serving'] } } },
    { $group: { _id: '$serviceId', waiting: { $sum: { $cond: [{ $eq: ['$status', 'waiting'] }, 1, 0] } }, serving: { $max: { $cond: [{ $eq: ['$status', 'serving'] }, '$number', null] } } } },
  ]);
  const [configs] = await Promise.all([ServiceConfig.find().lean()]);
  const byId = new Map(rows.map((r) => [r._id, r]));
  const configById = new Map(configs.map((c) => [c.serviceId, c]));
  res.json(SERVICES.map((s) => ({ ...s, ...(configById.get(s.id) ?? {}), waiting: byId.get(s.id)?.waiting ?? 0, serving: byId.get(s.id)?.serving ?? null, full: (byId.get(s.id)?.waiting ?? 0) >= s.capacity })));
});

queueRoutes.get('/display/:serviceId', async (req, res) => {
  const service = findService(req.params.serviceId);
  if (!service) throw fail(404, 'Unknown service.');
  const tokens = await Token.find({ serviceId: req.params.serviceId, day: today(), active: true })
    .sort({ priority: -1, number: 1 });
  res.json({
    serving: tokens.find((t) => t.status === 'serving')?.number ?? null,
    desk: service.desk,
    next: await Promise.all(tokens.filter((t) => t.status === 'waiting').slice(0, 5).map(async (t) => ({ number: t.number, ahead: await Token.countDocuments({ serviceId: t.serviceId, day: t.day, active: true, $or: [{ status: 'serving' }, ...(t.priority ? [] : [{ status: 'waiting', priority: true }]), { status: 'waiting', priority: t.priority, number: { $lt: t.number } }] }) }))),
    service: { name: service.name, minutes: service.minutes, location: service.location },
  });
});

queueRoutes.post('/tokens', user, async (req, res) => {
  const error = validateJoin(req.body);
  if (error) throw fail(400, error);
  const { serviceId, priority, utr } = req.body;
  const service = { ...findService(serviceId), ...(await ServiceConfig.findOne({ serviceId }).lean()) };
  if (!service.open) throw fail(409, 'This service is currently closed.');
  const day = today();
  if (await Token.exists({ user: req.user.id, serviceId, day, active: true }))
    throw fail(409, 'You are already in this queue.');
  const count = await Token.countDocuments({ serviceId, day, status: { $in: ['waiting', 'serving'] }, active: true });
  if (count >= service.capacity) throw fail(409, 'This queue is full. Please try again later.');
  const counter = await Counter.findByIdAndUpdate(`${serviceId}:${day}`, { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' });
  const earlier = await Token.find({ serviceId, day, active: true, status: { $in: ['waiting', 'serving'] } }).select('number priority status').lean();
  const initialAhead = earlier.filter((entry) => entry.status === 'serving' || (priority ? entry.priority && entry.number < counter.seq : entry.priority || entry.number < counter.seq)).length;
  let token;
  try { token = await Token.create({
    user: req.user.id, serviceId, day, number: counter.seq,
    priority: Boolean(priority), utr: priority ? utr : undefined, initialAhead,
  }); } catch (error) {
    if (error.code === 11000) throw fail(409, 'You are already in this queue.');
    throw error;
  }
  res.status(201).json(await describe(token));
});

queueRoutes.get('/tokens/mine', user, async (req, res) => {
  const tokens = await Token.find({ user: req.user.id, day: today() }).sort('-createdAt');
  res.json(await Promise.all(tokens.map(describe)));
});

queueRoutes.patch('/tokens/:id/cancel', user, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw fail(400, 'Invalid token ID.');
  const token = await Token.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id, status: 'waiting' },
    { status: 'cancelled', active: false }, { returnDocument: 'after' });
  if (!token) throw fail(409, 'Only your waiting token can be cancelled.');
  res.json(await describe(token));
});
