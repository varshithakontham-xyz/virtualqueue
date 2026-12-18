import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models.js';

const { app } = await import('./app.js');
const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 5000 } = process.env;
try {
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
  await mongoose.connect(MONGO_URI);
  if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.exists({ email: ADMIN_EMAIL.toLowerCase() }))) {
    await User.create({ name: 'Admin', email: ADMIN_EMAIL, role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) });
  }
  app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
