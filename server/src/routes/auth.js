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
  if (await User.exists({ email: email.toLowerCase() })) throw fail(409, 'Email already registered.');
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json(sign(user));
});

authRoutes.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password))) throw fail(401, 'Wrong email or password.');
  res.json(sign(user));
});
