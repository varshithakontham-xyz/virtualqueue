import jwt from 'jsonwebtoken';
import { fail } from './rules.js';

export const sign = (user) => ({
  token: jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { name: user.name, role: user.role },
});

export const requireRole = (role) => (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('Authentication is not configured.');
    req.user = jwt.verify(req.get('authorization')?.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    throw fail(401, 'Please log in again.');
  }
  if (req.user.role !== role) throw fail(403, 'You do not have access to this.');
  next();
};
