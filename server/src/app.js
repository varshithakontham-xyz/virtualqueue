import express from 'express';
import cors from 'cors';
import { authRoutes } from './routes/auth.js';
import { queueRoutes } from './routes/queue.js';
import { adminRoutes } from './routes/admin.js';

export const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', queueRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'That action was already done. Refresh and try again.' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Server error. Try again.' : err.message });
});
