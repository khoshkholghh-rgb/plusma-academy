import cors from 'cors';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import {
  extractAuthUser,
  hashPassword,
  requireAuth,
  requireRole,
  signToken,
  verifyPassword,
} from './auth.mjs';
import { createPaymentRequest, getPaymentConfig, verifyPaymentRequest } from './payment.mjs';
import { createInitialDb } from './seed.mjs';

const PORT = Number(process.env.PORT || 4100);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.ACADEMY_DATA_DIR || path.resolve('./data');
const UPLOADS_DIR = process.env.ACADEMY_UPLOADS_DIR || path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

import crypto from 'node:crypto';

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const seed = createInitialDb();
  parsed.jobs = parsed.jobs || seed.jobs;
  parsed.jobApplications = parsed.jobApplications || [];
  parsed.talentRequests = parsed.talentRequests || [];
  parsed.generalRequests = parsed.generalRequests || [];
  return parsed;
}

let db = loadDb();

const authAttempts = new Map();
function authRateLimit(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = authAttempts.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  authAttempts.set(ip, entry);
  if (entry.count > 25) {
    return res.status(429).json({ error: 'تعداد تلاش های ورود بیش از حد مجاز است. لطفا کمی بعد تلاش کنید.' });
  }
  next();
}

function saveDb() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const safeBase = path
      .basename(file.originalname || 'file', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase || 'upload'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Health
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'plusma-academy-api',
    payment: getPaymentConfig(),
    counts: {
      courses: db.courses.length,
      articles: db.articles.length,
      podcasts: db.podcasts.length,
      videos: db.videos.length,
    },
  });
});

// Public Bootstrap
app.get('/api/bootstrap', (req, res) => {
  const user = extractAuthUser(req);
  const enrolledIds = user ? db.enrollments[user.id] || [] : [];
  const lessonProgress = user ? db.progress[user.id] || {} : {};

  res.json({
    courses: db.courses.filter((c) => c.status !== 'pending'),
    podcasts: db.podcasts,
    videos: db.videos,
    articles: db.articles.filter((a) => a.published),
    jobs: (db.jobs || []).filter((j) => j.status === 'active'),
    siteSettings: db.siteSettings,
    payment: getPaymentConfig(),
    user: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null,
    enrolledIds,
    lessonProgress,
  });
});

// Auth Routes
app.post('/api/auth/login', authRateLimit, (req, res) => {
  const { email, password } = req.body || {};
  const found = db.users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  if (!found || !verifyPassword(String(password || ''), found.passwordHash)) {
    return res.status(401).json({ error: 'ایمیل یا رمز عبور نادرست است.' });
  }
  const token = signToken({ id: found.id, name: found.name, email: found.email, role: found.role });
  res.json({
    token,
    user: { id: found.id, name: found.name, email: found.email, role: found.role },
    enrolledIds: db.enrollments[found.id] || [],
    lessonProgress: db.progress[found.id] || {},
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!name?.trim() || !cleanEmail || String(password || '').length < 6) {
    return res.status(400).json({ error: 'نام، ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری الزامی است.' });
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'این ایمیل قبلا ثبت شده است.' });
  }
  // Never allow self-registration as admin
  const safeRole = role === 'instructor' ? 'instructor' : 'student';
  const newUser = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    role: safeRole,
    passwordHash: hashPassword(String(password)),
  };
  db.users.push(newUser);
  saveDb();
  const token = signToken({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });
  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
    enrolledIds: [],
    lessonProgress: {},
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role },
    enrolledIds: db.enrollments[req.user.id] || [],
    lessonProgress: db.progress[req.user.id] || {},
  });
});

// Certificates (public verify)
app.get('/api/certificates/verify/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const found = db.certificates.find((c) => c.code.toUpperCase() === code);
  if (!found) return res.status(404).json({ error: 'گواهینامه ای با این کد یافت نشد.' });
  res.json({ certificate: found });
});

// Coupons (public validate)
app.post('/api/coupons/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const pct = db.coupons[code];
  if (!pct) return res.status(404).json({ ok: false, message: 'کد تخفیف معتبر نیست.' });
  res.json({ ok: true, code, discountPercent: pct, message: `تخفیف ${pct} درصدی اعمال شد.` });
});

// Courses (public single course read, protected write)
app.get('/api/courses/:id', (req, res) => {
  const found = db.courses.find((c) => c.id === req.params.id);
  if (!found || found.status === 'pending') {
    const user = extractAuthUser(req);
    if (!found || (user?.role !== 'admin' && user?.id !== found.ownerId)) {
      return res.status(404).json({ error: 'دوره یافت نشد.' });
    }
  }
  res.json({ course: found });
});

app.post('/api/courses', requireRole('instructor', 'admin'), (req, res) => {
  const payload = req.body || {};
  if (!payload.title?.trim() || !payload.desc?.trim()) {
    return res.status(400).json({ error: 'عنوان و توضیح دوره الزامی است.' });
  }
  const isAdmin = req.user.role === 'admin';
  const course = {
    ...payload,
    id: payload.id || `course-${Date.now()}`,
    ownerId: req.user.id,
    instructorName: payload.instructorName || req.user.name,
    status: isAdmin && payload.status === 'published' ? 'published' : 'pending',
    salesCount: 0,
  };
  db.courses.unshift(course);
  saveDb();
  res.status(201).json({ course });
});

// Instructor own courses
app.get('/api/instructor/courses', requireRole('instructor', 'admin'), (req, res) => {
  const mine =
    req.user.role === 'admin'
      ? db.courses
      : db.courses.filter((c) => c.ownerId === req.user.id || c.status !== 'pending');
  res.json({ courses: mine });
});

// Media Upload (Admin or Instructor)
app.post('/api/media/upload', requireRole('instructor', 'admin'), upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'فایلی ارسال نشده است.' });
  }
  const mime = req.file.mimetype || '';
  const type = mime.startsWith('audio/') ? 'audio' : mime.startsWith('video/') ? 'video' : 'image';
  const asset = {
    id: `media-${Date.now()}`,
    name: req.file.originalname,
    type,
    url: `/uploads/${req.file.filename}`,
    sizeLabel: `${Math.max(1, Math.round(req.file.size / 1024))} KB`,
    uploadedAt: new Date().toLocaleDateString('fa-IR'),
  };
  db.mediaAssets.unshift(asset);
  saveDb();
  res.status(201).json({ asset });
});

// Checkout & Payment Gateway Adapter
app.post('/api/payments/checkout', async (req, res) => {
  try {
    const { courseIds, couponCode, fullName, phone, mode } = req.body || {};
    if (!Array.isArray(courseIds) || courseIds.length === 0) {
      return res.status(400).json({ error: 'سبد دوره ها خالی است.' });
    }
    const selected = db.courses.filter((c) => courseIds.includes(c.id));
    if (selected.length === 0) {
      return res.status(400).json({ error: 'دوره معتبری انتخاب نشده است.' });
    }
    const subtotal = selected.reduce((s, c) => s + (Number(c.priceNum) || 0), 0);
    const pct = couponCode ? db.coupons[String(couponCode).trim().toUpperCase()] || 0 : 0;
    const totalAmount = Math.max(0, subtotal - Math.round((subtotal * pct) / 100));
    const orderId = `ORD-${Date.now()}`;

    const user = extractAuthUser(req);
    const gw = await createPaymentRequest({
      orderId,
      amountToman: totalAmount,
      description: `ثبت نام ${selected.length} دوره در پلاسما آکادمی`,
      mobile: phone,
    });

    const orderToken = crypto.randomBytes(24).toString('hex');
    const order = {
      id: orderId,
      userId: user?.id || null,
      orderToken,
      fullName: String(fullName || '').trim(),
      phone: String(phone || '').trim(),
      mode: mode || 'حضوری',
      courseIds: selected.map((c) => c.id),
      subtotal,
      discountPercent: pct,
      totalAmount,
      provider: gw.provider,
      authority: gw.authority,
      isSandbox: gw.isSandbox,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    saveDb();

    res.status(201).json({
      order: { id: order.id, authority: order.authority, orderToken },
      paymentUrl: gw.paymentUrl,
      isSandbox: gw.isSandbox,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'خطا در ایجاد سفارش پرداخت' });
  }
});

app.post('/api/payments/verify', async (req, res) => {
  try {
    const { orderId, authority, orderToken } = req.body || {};
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });

    const user = extractAuthUser(req);
    const isOwner =
      (order.orderToken && orderToken && order.orderToken === orderToken) ||
      (order.userId && user?.id && order.userId === user.id);
    if (!isOwner) {
      return res.status(403).json({ error: 'عدم دسترسی به تایید این سفارش.' });
    }

    if (order.status === 'paid') {
      return res.json({ verified: true, order: { id: order.id, status: order.status, refId: order.refId } });
    }

    const result = await verifyPaymentRequest({ order, authority });
    if (!result.verified) {
      return res.status(400).json({ verified: false, error: result.error });
    }

    order.status = 'paid';
    order.refId = result.refId;
    order.paidAt = new Date().toISOString();

    db.courses = db.courses.map((c) =>
      order.courseIds.includes(c.id) ? { ...c, salesCount: (c.salesCount || 0) + 1 } : c
    );

    const targetUserId = order.userId || user?.id;
    if (targetUserId) {
      const existing = db.enrollments[targetUserId] || [];
      db.enrollments[targetUserId] = Array.from(new Set([...existing, ...order.courseIds]));
    }
    saveDb();

    res.json({ verified: true, order: { id: order.id, status: order.status }, refId: result.refId });
  } catch (err) {
    res.status(500).json({ error: err.message || 'خطا در تایید پرداخت' });
  }
});

// ==================== V2 CAREER, JOBS & EMPLOYERS ====================
app.get('/api/jobs', (_req, res) => {
  res.json({ jobs: (db.jobs || []).filter((j) => j.status === 'active') });
});

app.post('/api/jobs/:id/apply', (req, res) => {
  const job = (db.jobs || []).find((j) => j.id === req.params.id && j.status === 'active');
  if (!job) return res.status(404).json({ error: 'فرصت شغلی فعال یافت نشد.' });
  const { fullName, phone, email, summary, consent } = req.body || {};
  if (!fullName?.trim() || !phone?.trim() || !consent) {
    return res.status(400).json({ error: 'نام، شماره تماس و رضایت ارسال رزومه الزامی است.' });
  }
  const duplicate = (db.jobApplications || []).some(
    (a) => a.jobId === job.id && a.phone === phone.trim()
  );
  if (duplicate) {
    return res.status(409).json({ error: 'قبلا برای این فرصت شغلی درخواست ثبت کرده اید.' });
  }
  const trackingCode = `APP-${Date.now().toString().slice(-6)}`;
  const appRecord = {
    id: `app-${Date.now()}`,
    trackingCode,
    jobId: job.id,
    jobTitle: job.title,
    fullName: fullName.trim(),
    phone: phone.trim(),
    email: String(email || '').trim(),
    summary: String(summary || '').trim(),
    status: 'ثبت شده',
    createdAt: new Date().toISOString(),
  };
  db.jobApplications.unshift(appRecord);
  saveDb();
  res.status(201).json({ application: appRecord });
});

app.post('/api/career/general-request', (req, res) => {
  const { fullName, phone, targetRole, city, experience, consent } = req.body || {};
  if (!fullName?.trim() || !phone?.trim() || !targetRole?.trim() || !consent) {
    return res.status(400).json({ error: 'نام، موبایل، عنوان شغلی و تایید رضایت الزامی است.' });
  }
  const trackingCode = `CAR-${Date.now().toString().slice(-6)}`;
  const record = {
    id: `gen-${Date.now()}`,
    trackingCode,
    fullName: fullName.trim(),
    phone: phone.trim(),
    targetRole: targetRole.trim(),
    city: String(city || 'اصفهان').trim(),
    experience: String(experience || '').trim(),
    status: 'در حال بررسی',
    createdAt: new Date().toISOString(),
  };
  db.generalRequests.unshift(record);
  saveDb();
  res.status(201).json({ request: record });
});

app.post('/api/employers/requests', (req, res) => {
  const { organization, contactName, phone, jobTitle, headcount, city, skills, visibility } = req.body || {};
  if (!organization?.trim() || !contactName?.trim() || !phone?.trim() || !jobTitle?.trim()) {
    return res.status(400).json({ error: 'نام سازمان، رابط، شماره تماس و عنوان شغلی الزامی است.' });
  }
  const trackingCode = `EMP-${Date.now().toString().slice(-6)}`;
  const record = {
    id: `emp-${Date.now()}`,
    trackingCode,
    organization: organization.trim(),
    contactName: contactName.trim(),
    phone: phone.trim(),
    jobTitle: jobTitle.trim(),
    headcount: Number(headcount) || 1,
    city: String(city || 'اصفهان').trim(),
    skills: String(skills || '').trim(),
    visibility: visibility || 'انتشار عمومی',
    stage: 'بررسی کارشناس پلاسما',
    createdAt: new Date().toISOString(),
  };
  db.talentRequests.unshift(record);
  saveDb();
  res.status(201).json({ request: record });
});

// Student Progress
app.post('/api/student/progress', requireAuth, (req, res) => {
  const { courseId, percent } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'شناسه دوره الزامی است.' });
  if (!db.progress[req.user.id]) db.progress[req.user.id] = {};
  db.progress[req.user.id][courseId] = Math.min(100, Math.max(0, Number(percent) || 0));
  saveDb();
  res.json({ lessonProgress: db.progress[req.user.id] });
});

// Corporate Inquiries (Public Submit)
app.post('/api/corporate/inquiries', (req, res) => {
  const { company, contactName, phone, teamSize, topic, notes } = req.body || {};
  if (!company?.trim() || !contactName?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'نام شرکت، رابط و شماره تماس الزامی است.' });
  }
  const inquiry = {
    id: `corp-${Date.now()}`,
    company: company.trim(),
    contactName: contactName.trim(),
    phone: phone.trim(),
    teamSize,
    topic,
    notes: notes || '',
    createdAt: new Date().toISOString(),
  };
  db.corporateInquiries.unshift(inquiry);
  saveDb();
  res.status(201).json({ inquiry });
});

// ==================== ADMIN-ONLY ENDPOINTS ====================
app.get('/api/admin/overview', requireRole('admin'), (_req, res) => {
  res.json({
    courses: db.courses,
    articles: db.articles,
    podcasts: db.podcasts,
    videos: db.videos,
    mediaAssets: db.mediaAssets,
    certificates: db.certificates,
    coupons: db.coupons,
    siteSettings: db.siteSettings,
    orders: db.orders,
    corporateInquiries: db.corporateInquiries,
    jobs: db.jobs || [],
    jobApplications: db.jobApplications || [],
    talentRequests: db.talentRequests || [],
    generalRequests: db.generalRequests || [],
    payment: getPaymentConfig(),
  });
});

app.patch('/api/courses/:id', requireRole('admin'), (req, res) => {
  const idx = db.courses.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'دوره یافت نشد.' });
  db.courses[idx] = { ...db.courses[idx], ...req.body };
  saveDb();
  res.json({ course: db.courses[idx] });
});

app.delete('/api/courses/:id', requireRole('admin'), (req, res) => {
  db.courses = db.courses.filter((c) => c.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.delete('/api/media/:id', requireRole('admin'), (req, res) => {
  db.mediaAssets = db.mediaAssets.filter((m) => m.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.post('/api/articles', requireRole('admin'), (req, res) => {
  const art = { ...req.body, id: req.body?.id || `art-${Date.now()}` };
  db.articles.unshift(art);
  saveDb();
  res.status(201).json({ article: art });
});

app.patch('/api/articles/:id', requireRole('admin'), (req, res) => {
  const idx = db.articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'مقاله یافت نشد.' });
  db.articles[idx] = { ...db.articles[idx], ...req.body };
  saveDb();
  res.json({ article: db.articles[idx] });
});

app.delete('/api/articles/:id', requireRole('admin'), (req, res) => {
  db.articles = db.articles.filter((a) => a.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.post('/api/podcasts', requireRole('admin'), (req, res) => {
  const ep = { ...req.body, id: req.body?.id || `pod-${Date.now()}` };
  db.podcasts.unshift(ep);
  saveDb();
  res.status(201).json({ podcast: ep });
});

app.delete('/api/podcasts/:id', requireRole('admin'), (req, res) => {
  db.podcasts = db.podcasts.filter((p) => p.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.post('/api/videos', requireRole('admin'), (req, res) => {
  const vid = { ...req.body, id: req.body?.id || `vid-${Date.now()}` };
  db.videos.unshift(vid);
  saveDb();
  res.status(201).json({ video: vid });
});

app.delete('/api/videos/:id', requireRole('admin'), (req, res) => {
  db.videos = db.videos.filter((v) => v.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.post('/api/certificates', requireRole('admin'), (req, res) => {
  const cert = { ...req.body, code: String(req.body?.code || '').trim().toUpperCase() };
  db.certificates.unshift(cert);
  saveDb();
  res.status(201).json({ certificate: cert });
});

app.post('/api/coupons', requireRole('admin'), (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const pct = Math.min(90, Math.max(5, Number(req.body?.percent) || 10));
  if (!code) return res.status(400).json({ error: 'کد تخفیف الزامی است.' });
  db.coupons[code] = pct;
  saveDb();
  res.status(201).json({ coupons: db.coupons });
});

app.put('/api/settings', requireRole('admin'), (req, res) => {
  db.siteSettings = { ...db.siteSettings, ...req.body };
  saveDb();
  res.json({ siteSettings: db.siteSettings });
});

app.listen(PORT, HOST, () => {
  console.log(`plusma-academy-api listening on http://${HOST}:${PORT}`);
});
