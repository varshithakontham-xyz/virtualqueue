import { Router } from 'express';
import mongoose from 'mongoose';
import { Token, ServiceConfig } from '../models.js';
import { requireRole } from '../auth.js';
import { SERVICES, findService, today, fail } from '../rules.js';

export const adminRoutes = Router();
adminRoutes.use(requireRole('admin'));

adminRoutes.get('/queue/:serviceId', async (req, res) => {
  if (!findService(req.params.serviceId)) throw fail(404, 'Unknown service.');
  const tokens = await Token.find({ serviceId: req.params.serviceId, day: today() })
    .sort({ priority: -1, number: 1 }).populate('user', 'name phone');
  res.json(tokens.map((t) => ({
    id: t.id, number: t.number, status: t.status, priority: t.priority, utr: t.utr,
    appointmentAt: t.appointmentAt, name: t.user?.name, phone: t.user?.phone,
  })));
});

adminRoutes.get('/services', async (req, res) => {
  const configs = await ServiceConfig.find().lean();
  res.json(SERVICES.map((s) => ({ ...s, ...(configs.find((c) => c.serviceId === s.id) ?? {}) })));
});

adminRoutes.patch('/services/:serviceId', async (req, res) => {
  const base = findService(req.params.serviceId);
  if (!base) throw fail(404, 'Unknown service.');
  const { open, minutes, opensAt, closesAt } = req.body ?? {};
  const validTime = (v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  if (typeof open !== 'boolean' || !Number.isInteger(minutes) || minutes < 1 || minutes > 240 || !validTime(opensAt) || !validTime(closesAt) || opensAt >= closesAt) throw fail(400, 'Provide service status, duration from 1 to 240 minutes, and valid operating hours.');
  const config = await ServiceConfig.findOneAndUpdate({ serviceId: base.id }, { open, minutes, opensAt, closesAt }, { upsert: true, new: true, runValidators: true });
  res.json({ ...base, ...config.toObject() });
});

adminRoutes.post('/queue/:serviceId/next', async (req, res) => {
  const { serviceId } = req.params;
  if (!findService(serviceId)) throw fail(404, 'Unknown service.');
  const queue = { serviceId, day: today() };
  if (await Token.exists({ ...queue, status: 'serving', active: true })) throw fail(409, 'Complete or skip the serving token first.');
  const next = await Token.findOneAndUpdate({ ...queue, status: 'waiting', active: true }, { status: 'serving', servingAt: new Date() },
    { sort: { priority: -1, number: 1 }, returnDocument: 'after' });
  res.json({ serving: next?.number ?? null });
});

adminRoutes.patch('/tokens/:id/status', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw fail(400, 'Invalid token ID.');
  const { status } = req.body ?? {};
  if (!['done', 'skipped'].includes(status)) throw fail(400, 'Choose completed or skipped.');
  const token = await Token.findOneAndUpdate(
    { _id: req.params.id, status: 'serving', active: true },
    { status, active: false }, { returnDocument: 'after' });
  if (!token) throw fail(409, 'Only the currently serving token can be completed or skipped.');
  res.json({ id: token.id, number: token.number, status: token.status });
});

adminRoutes.patch('/tokens/:id/schedule', async (req, res) => {
  if (typeof req.body?.appointmentAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(req.body.appointmentAt)) throw fail(400, 'Enter a valid appointment date and time.');
  const at = new Date(req.body.appointmentAt);
  if (Number.isNaN(at.getTime()) || !(at > new Date())) throw fail(400, 'Choose a future date and time.');
  const tokenRecord = await Token.findById(req.params.id);
  if (!tokenRecord || tokenRecord.status !== 'waiting' || !tokenRecord.active) throw fail(404, 'Waiting token not found.');
  const service = { ...findService(tokenRecord.serviceId), ...(await ServiceConfig.findOne({ serviceId: tokenRecord.serviceId }).lean()) };
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
  if (parts < service.opensAt || parts >= service.closesAt) throw fail(400, `Choose a time during operating hours (${service.opensAt}–${service.closesAt}).`);
  const token = mongoose.isValidObjectId(req.params.id) && await Token.findOneAndUpdate(
    { _id: req.params.id, status: 'waiting', active: true }, { appointmentAt: at }, { returnDocument: 'after' });
  if (!token) throw fail(404, 'Waiting token not found.');
  res.json({ ok: true });
});

adminRoutes.get('/reports', async (req, res) => {
  const day = today();
  const [totals, services, hours] = await Promise.all([
    Token.aggregate([
      { $match: { day } },
      { $group: { _id: null,
        served: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        waitingTotal: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, { $subtract: ['$servingAt', '$createdAt'] }, 0] } },
        waited: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, 1, 0] } },
      } },
    ]),
    Token.aggregate([
      { $match: { day } },
      { $group: { _id: '$serviceId',
        served: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        waitingMs: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, { $subtract: ['$servingAt', '$createdAt'] }, 0] } },
        waitCount: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, 1, 0] } },
        serviceMs: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, { $subtract: ['$updatedAt', '$servingAt'] }, 0] } },
        serviceCount: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'done'] }, { $ne: ['$servingAt', null] }] }, 1, 0] } },
      } },
    ]),
    Token.aggregate([
      { $match: { day, status: 'done', servingAt: { $ne: null } } },
      { $group: { _id: { $hour: { date: '$servingAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } },
      { $sort: { count: -1, '_id': 1 } }, { $limit: 1 },
    ]),
  ]);
  const total = totals[0] ?? { served: 0, cancelled: 0, waitingTotal: 0, waited: 0 };
  res.json({
    served: total.served, cancelled: total.cancelled,
    averageWaitMinutes: total.waited ? Math.round(total.waitingTotal / total.waited / 60000) : null,
    busiestHour: hours.length ? `${String(hours[0]._id).padStart(2, '0')}:00` : null,
    services: services.map((row) => ({
      service: findService(row._id)?.name ?? row._id, served: row.served, cancelled: row.cancelled,
      averageWaitMinutes: row.waitCount ? Math.round(row.waitingMs / row.waitCount / 60000) : null,
      averageServiceMinutes: row.serviceCount ? Math.round(row.serviceMs / row.serviceCount / 60000) : null,
    })),
  });
});
