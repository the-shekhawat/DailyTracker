import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const userId = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true };

export const User = model('User', new Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: { type: String, select: false },
  profilePicture: String,
  resetHash: { type: String, select: false },
  resetExpires: { type: Date, select: false },
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true }));

export const Task = model('Task', new Schema({
  userId,
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  category: { type: String, enum: ['Study', 'Fitness', 'Personal', 'Work'], default: 'Personal' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  frequency: { type: String, enum: ['Daily', 'Weekly', 'Custom'], default: 'Daily' },
  reminder: { type: String, match: /^$|^\d{2}:\d{2}$/ },
  isActive: { type: Boolean, default: true }
}, { timestamps: true }));

const status = new Schema({
  userId,
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD avoids timezone shifts
  status: { type: String, enum: ['completed', 'missed', 'unmarked'] }
}, { timestamps: true });
status.index({ taskId: 1, date: 1 }, { unique: true });
export const Status = model('DailyTaskStatus', status);
