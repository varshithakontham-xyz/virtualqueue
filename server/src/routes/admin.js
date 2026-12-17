import { Router } from 'express';
import mongoose from 'mongoose';
import { Token } from '../models.js';
import { requireRole } from '../auth.js';
import { findService, today, fail } from '../rules.js';

export const adminRoutes = Router();
adminRoutes.use(requireRole('admin'));

adminRoutes.get('/queue/:serviceId', async (req, res) => {
  const tokens = await Token.find({ serviceId: req.params.serviceId, day: today(), active: true })
    .sort({ priority: -1, number: 1 }).populate('user', 'name phone');
  res.json(tokens.map((t) => ({
    id: t.id, number: t.number, status: t.status, priority: t.priority, utr: t.utr,
    appointmentAt: t.appointmentAt, name: t.user?.name, phone: t.user?.phone,
  })));
});

adminRoutes.post('/queue/:serviceId/next', async (req, res) => {
  const { serviceId } = req.params;
  if (!findService(serviceId)) throw fail(404, 'Unknown service.');
  const queue = { serviceId, day: today() };
  await Token.updateMany({ ...queue, status: 'serving' }, { status: 'done', active: false });
  const next = await Token.findOneAndUpdate({ ...queue, status: 'waiting' }, { status: 'serving' },
    { sort: { priority: -1, number: 1 }, returnDocument: 'after' });
  res.json({ serving: next?.number ?? null });
});

adminRoutes.patch('/tokens/:id/schedule', async (req, res) => {
  const at = new Date(req.body?.appointmentAt);
  if (!(at > new Date())) throw fail(400, 'Choose a future date and time.');
  const token = mongoose.isValidObjectId(req.params.id) && await Token.findOneAndUpdate(
    { _id: req.params.id, status: 'waiting' }, { appointmentAt: at });
  if (!token) throw fail(404, 'Waiting token not found.');
  res.json({ ok: true });
});

adminRoutes.get('/reports', async (req, res) => {
  const since = today(new Date(Date.now() - 6 * 86400000));
  const rows = await Token.aggregate([
    { $match: { day: { $gte: since } } },
    { $group: {
      _id: '$serviceId',
      week: { $sum: 1 },
      today: { $sum: { $cond: [{ $eq: ['$day', today()] }, 1, 0] } },
    } },
  ]);
  res.json(rows.map((r) => ({ service: findService(r._id)?.name ?? r._id, today: r.today, week: r.week })));
});
