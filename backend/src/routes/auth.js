import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models.js';
import { sign } from '../auth.js';
import { validateRegister, fail } from '../rules.js';

export const authRoutes = Router();

authRoutes.post('/register', async (req, res) => {
  const error = validateRegister(req.body);
  if (error) throw fail(400, error);
  const { name, email, phone, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw fail(409, 'Email already registered.');
  let user;
  try { user = await User.create({ name: name.trim(), email: normalizedEmail, phone, password: await bcrypt.hash(password, 10) }); }
  catch (error) { if (error.code === 11000) throw fail(409, 'Email already registered.'); throw error; }
  res.status(201).json(sign(user));
});

authRoutes.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') throw fail(400, 'Enter your email and password.');
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) throw fail(401, 'Wrong email or password.');
  res.json(sign(user));
});
