import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: String,
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}));

const tokenSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  serviceId: { type: String, required: true },
  day: { type: String, required: true },
  number: { type: Number, required: true },
  initialAhead: { type: Number, min: 0, default: null },
  priority: { type: Boolean, default: false },
  utr: String,
  appointmentAt: Date,
  servingAt: Date,
  status: { type: String, enum: ['waiting', 'serving', 'done', 'skipped', 'cancelled'], default: 'waiting' },
  active: { type: Boolean, default: true },
}, { timestamps: true });
tokenSchema.index({ user: 1, serviceId: 1, day: 1 }, { unique: true, partialFilterExpression: { active: true } });
tokenSchema.index({ serviceId: 1, day: 1 }, { unique: true, partialFilterExpression: { status: 'serving' } });
export const Token = model('Token', tokenSchema);
export const Counter = model('Counter', new Schema({ _id: String, seq: Number }));
export const ServiceConfig = model('ServiceConfig', new Schema({
  serviceId: { type: String, required: true, unique: true },
  open: { type: Boolean, default: true },
  minutes: { type: Number, min: 1, max: 240, required: true },
  opensAt: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/, required: true },
  closesAt: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/, required: true },
}, { timestamps: true }));
