import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import { User, Task, Status } from './models.js';

const { JWT_SECRET, MONGO_URI, NODE_ENV, RESEND_API_KEY, MAIL_FROM, APP_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
if (!JWT_SECRET || !MONGO_URI) throw new Error('Set JWT_SECRET and MONGO_URI (server/.env locally, Environment Variables on Vercel)');

// Never built from the request's Host header, which the sender controls
const appUrl = (APP_URL || (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:5173')).replace(/\/$/, '');

// Serverless instances are reused, so keep one connection per instance
let db;
const connectDB = () => db ??= mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .catch(e => { db = undefined; throw e; });

async function sendReset(to, link) {
  if (!RESEND_API_KEY || !MAIL_FROM) {
    if (NODE_ENV !== 'production') console.log(`Reset link: ${link}`);
    else console.warn('Password reset email not sent: set RESEND_API_KEY and MAIL_FROM');
    return;
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_FROM, to, subject: 'Reset your DailyTrack password', text: `Open this link within 15 minutes to reset your password:\n${link}\n\nIf you did not ask for this, ignore this email.` })
  });
  // Logged only: a different response would reveal which emails are registered
  if (!r.ok) console.error(`Reset email failed: ${r.status} ${await r.text()}`);
}

const app = express();
app.set('trust proxy', 1); // Vercel's proxy: rate limits need the real client IP
app.use(express.json({ limit: '20kb' }), cookieParser());
app.use(async (req, res, next) => { await connectDB(); next(); });

const cookie = { httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production' };
const check = (...rules) => [...rules, (req, res, next) => {
  const e = validationResult(req);
  e.isEmpty() ? next() : res.status(400).json({ message: `Invalid ${e.array()[0].path}` });
}];
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });

const publicUser = u => ({ name: u.name, email: u.email, profilePicture: u.profilePicture });
function signIn(res, user, remember) {
  const token = jwt.sign({ id: user.id, v: user.tokenVersion }, JWT_SECRET, { expiresIn: remember ? '30d' : '1d' });
  res.cookie('token', token, { ...cookie, ...(remember && { maxAge: 30 * 864e5 }) });
  res.json(publicUser(user));
}
async function auth(req, res, next) {
  try {
    const { id, v } = jwt.verify(req.cookies.token, JWT_SECRET);
    const user = await User.findById(id);
    if (!user || user.tokenVersion !== v) throw new Error();
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Please log in' }); }
}

const email = body('email').isEmail().toLowerCase();
const password = body('password').isString().isLength({ min: 8, max: 72 });

app.post('/api/auth/register', limit, check(body('name').isString().trim().notEmpty(), email, password), async (req, res) => {
  if (await User.exists({ email: req.body.email })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name: req.body.name, email: req.body.email, password: await bcrypt.hash(req.body.password, 12) });
  signIn(res, user);
});
app.post('/api/auth/login', limit, check(email, password), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  signIn(res, user, req.body.remember);
});
app.get('/api/auth/me', auth, (req, res) => res.json(publicUser(req.user)));
app.post('/api/auth/logout', auth, async (req, res) => {
  await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie('token', cookie).json({ ok: true });
});

app.put('/api/users/change-password', auth, limit, check(body('current').isString(), body('newPassword').isString().isLength({ min: 8, max: 72 })), async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await bcrypt.compare(req.body.current, user.password))) return res.status(400).json({ message: 'Current password is wrong' });
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  user.tokenVersion += 1; // signs out other devices
  await user.save();
  signIn(res, user);
});

const sha = t => crypto.createHash('sha256').update(t).digest('hex');
app.post('/api/auth/forgot-password', limit, check(email), async (req, res) => {
  const token = crypto.randomBytes(32).toString('hex');
  const user = await User.findOneAndUpdate({ email: req.body.email }, { resetHash: sha(token), resetExpires: Date.now() + 15 * 60 * 1000 });
  if (user) await sendReset(user.email, `${appUrl}/reset/${token}`);
  res.json({ message: 'If that email is registered, a reset link has been created.' });
});
app.post('/api/auth/reset-password', limit, check(body('token').isString().notEmpty(), password), async (req, res) => {
  const user = await User.findOne({ resetHash: sha(req.body.token), resetExpires: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ message: 'This link is invalid or has expired' });
  user.password = await bcrypt.hash(req.body.password, 12);
  user.resetHash = user.resetExpires = undefined;
  user.tokenVersion += 1;
  await user.save();
  res.json({ message: 'Password reset. You can log in now.' });
});

app.get('/api/users/profile', auth, (req, res) => res.json(publicUser(req.user)));
app.put('/api/users/profile', auth, check(body('name').isString().trim().isLength({ min: 1, max: 60 }), body('profilePicture').optional().isString().isLength({ max: 15000 }).matches(/^$|^data:image\/jpeg;base64,/)), async (req, res) => {
  req.user.name = req.body.name;
  if (req.body.profilePicture !== undefined) req.user.profilePicture = req.body.profilePicture;
  await req.user.save();
  res.json(publicUser(req.user));
});

const pick = b => Object.fromEntries(['title', 'description', 'category', 'priority', 'frequency', 'reminder'].filter(k => k in b).map(k => [k, b[k]]));
const own = req => ({ _id: req.params.id, userId: req.user.id });
const found = (res, doc) => doc ? res.json(doc) : res.status(404).json({ message: 'Not found' });

app.get('/api/tasks', auth, async (req, res) => res.json(await Task.find({ userId: req.user.id })));
app.post('/api/tasks', auth, async (req, res) => res.status(201).json(await Task.create({ ...pick(req.body), userId: req.user.id })));
app.get('/api/tasks/:id', auth, async (req, res) => found(res, await Task.findOne(own(req))));
app.put('/api/tasks/:id', auth, async (req, res) => found(res, await Task.findOneAndUpdate(own(req), pick(req.body), { new: true, runValidators: true })));
// Soft delete keeps past months intact
app.delete('/api/tasks/:id', auth, async (req, res) => found(res, await Task.findOneAndUpdate(own(req), { isActive: false }, { new: true })));

const isDate = f => body(f).matches(/^\d{4}-\d{2}-\d{2}$/);
app.get('/api/status', auth, async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month) ? req.query.month : '';
  res.json(await Status.find({ userId: req.user.id, date: { $regex: `^${month}` } }));
});
app.post('/api/status', auth, check(body('taskId').isMongoId(), isDate('date'), body('status').isIn(['completed', 'missed', 'unmarked'])), async (req, res) => {
  const { taskId, date, status } = req.body;
  if (!(await Task.exists({ _id: taskId, userId: req.user.id, isActive: true }))) return res.status(404).json({ message: 'Task not found' });
  res.json(await Status.findOneAndUpdate({ taskId, date, userId: req.user.id }, { status }, { upsert: true, new: true }));
});

app.use((err, req, res, next) => {
  console.error(err);
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  res.status(bad ? 400 : 500).json({ message: bad ? 'Invalid data' : 'Server error' });
});
export default app;
