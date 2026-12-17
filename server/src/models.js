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
  priority: { type: Boolean, default: false },
  utr: String,
  appointmentAt: Date,
  status: { type: String, enum: ['waiting', 'serving', 'done', 'cancelled'], default: 'waiting' },
  active: { type: Boolean, default: true },
}, { timestamps: true });
tokenSchema.index({ user: 1, serviceId: 1, day: 1 }, { unique: true, partialFilterExpression: { active: true } });
tokenSchema.index({ serviceId: 1, day: 1 }, { unique: true, partialFilterExpression: { status: 'serving' } });
export const Token = model('Token', tokenSchema);
export const Counter = model('Counter', new Schema({ _id: String, seq: Number }));
