import crypto from 'node:crypto';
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
  setSessionValidator,
  signToken,
  verifyPassword,
  verifyToken,
} from './auth.mjs';
import { createDatabaseAdapter } from './db.mjs';
import { installResumeAssistant } from './resume-assistant.mjs';
import { getOtpConfig, sendOtpCode, verifyOtpCode } from './otp.mjs';
import { createPaymentRequest, getPaymentConfig, verifyPaymentRequest } from './payment.mjs';

const PORT = Number(process.env.PORT || 4100);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.ACADEMY_DATA_DIR || path.resolve('./data');
const UPLOADS_DIR = process.env.ACADEMY_UPLOADS_DIR || path.join(DATA_DIR, 'uploads');
const PRIVATE_DIR = path.join(DATA_DIR, 'private');
// Phase 19: real lesson videos live here, NOT under UPLOADS_DIR -- this
// folder is never mounted with express.static, so a file here has no
// direct public URL at all. The only way to it is the short-lived signed
// token issued by GET /api/lms/courses/:id/lessons/:lessonKey/video-token.
const LESSON_VIDEOS_DIR = path.join(PRIVATE_DIR, 'lesson-videos');
// Phase 20: Plusma Lab scenario-exercise file attachments (a student's own
// submitted work -- a checklist photo, an Excel file, a report). Private
// for the same reason as lesson videos: never a guessable public URL, only
// the submitter, the course's own instructor, or an admin can fetch one
// (see GET /api/lab-submissions/:id/file).
const LAB_SUBMISSIONS_DIR = path.join(PRIVATE_DIR, 'lab-submissions');
// Phase 24: Knowledge Hub / Resource Library -- supplementary files
// (PDF guides, slide decks, reference sheets) either standalone (courseId
// null, readable by any logged-in user) or tied to a specific course
// (readable only with real LMS access to that course -- see hasLmsAccess).
// Private for the same reason as the two dirs above: no file here ever
// gets a guessable public URL, only GET /api/resources/:id/download.
const RESOURCES_DIR = path.join(PRIVATE_DIR, 'resources');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_DIR, { recursive: true });
fs.mkdirSync(LESSON_VIDEOS_DIR, { recursive: true });
fs.mkdirSync(LAB_SUBMISSIONS_DIR, { recursive: true });
fs.mkdirSync(RESOURCES_DIR, { recursive: true });

const dbAdapter = createDatabaseAdapter(DATA_DIR);
let db = dbAdapter.loadJson();
dbAdapter.initPgSchema().catch((err) => console.error('PG init warning:', err.message));

// Phase 23: a login token is only really "signed out" once this check can
// say so -- see the comment on setSessionValidator in auth.mjs. A token
// with no jti (every non-login, special-purpose token this app issues) is
// never routed through this at all.
setSessionValidator((jti) => {
  const session = (db.sessions || []).find((s) => s.id === jti);
  return Boolean(session) && !session.revokedAt;
});

// A rough, honest device label parsed from the real User-Agent string --
// never a guessed device model. Good enough for a person to recognize
// "this is my phone" vs "this is my laptop" in a sessions list.
function parseDeviceLabel(ua) {
  const s = String(ua || '');
  let os = 'دستگاه ناشناس';
  if (/iphone/i.test(s)) os = 'آیفون';
  else if (/ipad/i.test(s)) os = 'آیپد';
  else if (/android/i.test(s)) os = 'اندروید';
  else if (/windows/i.test(s)) os = 'ویندوز';
  else if (/mac os/i.test(s)) os = 'مک';
  else if (/linux/i.test(s)) os = 'لینوکس';
  let browser = '';
  if (/edg\//i.test(s)) browser = 'Edge';
  else if (/chrome\//i.test(s)) browser = 'Chrome';
  else if (/firefox\//i.test(s)) browser = 'Firefox';
  else if (/safari\//i.test(s)) browser = 'Safari';
  return browser ? `${os} • ${browser}` : os;
}

// Phase 23: one real session record per login (not per request). The
// returned id becomes the token's `jti`, so revoking this record is what
// actually invalidates that specific login everywhere, immediately.
function createSession(userId, req) {
  const ua = req.headers['user-agent'] || '';
  const session = {
    id: crypto.randomBytes(16).toString('hex'),
    userId,
    deviceLabel: parseDeviceLabel(ua),
    userAgent: ua,
    ip: req.ip || req.socket?.remoteAddress || '',
    createdAt: new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
    revokedAt: null,
  };
  db.sessions = db.sessions || [];
  db.sessions.push(session);
  return session.id;
}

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
  dbAdapter.saveJson(db);
}

// Notifications Engine (Phase 21): a real, in-site notification record
// per user, written only at the moment a real event actually happens
// elsewhere in this file (a sale confirmed, a lab submission reviewed, a
// refund decided, a mentor session confirmed) -- never a scheduled/fake
// reminder and never a guessed outcome. There is no SMTP configured in
// this environment, so this is in-site only for now; email delivery can
// be added later as a thin wrapper around the same call sites once real
// SMTP credentials exist, without changing anything here.
const NOTIFICATIONS_PER_USER_CAP = 200;
function notifyUser(userId, { type, title, body, link }) {
  if (!userId || !title) return;
  db.notifications = db.notifications || [];
  db.notifications.push({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    type: type || 'general',
    title: String(title).slice(0, 200),
    body: body ? String(body).slice(0, 500) : '',
    link: link || '',
    read: false,
    createdAt: new Date().toISOString(),
  });
  // Keep each user's own notification history bounded -- trim their
  // oldest once they pass the cap, never another user's.
  const mine = db.notifications.filter((n) => n.userId === userId);
  if (mine.length > NOTIFICATIONS_PER_USER_CAP) {
    const toDrop = mine
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(0, mine.length - NOTIFICATIONS_PER_USER_CAP)
      .map((n) => n.id);
    db.notifications = db.notifications.filter((n) => !toDrop.includes(n.id));
  }
}

const AUDIT_LOG_CAP = 5000;
function appendAuditLog({ action, actorId, actorRole, targetType, targetId, metadata }) {
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.push({
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    action: String(action || 'unknown'),
    actorId: actorId || null,
    actorRole: actorRole || 'anonymous',
    targetType: targetType || '',
    targetId: targetId || '',
    metadata: metadata && typeof metadata === 'object' ? metadata : {},
  });
  if (db.auditLogs.length > AUDIT_LOG_CAP) {
    db.auditLogs = db.auditLogs.slice(db.auditLogs.length - AUDIT_LOG_CAP);
  }
}

const DEFAULT_COURSE_POLICIES = {
  access: 'دسترسی نامحدود به پنل و محتوای دوره پس از ثبت‌نام',
  support: 'پشتیبانی آموزشی و پرسش و پاسخ در پنل دوره',
  updates: 'دریافت رایگان بروزرسانی‌های سرفصل دوره',
};

function evaluateCourseReadiness(course) {
  const syllabus = Array.isArray(course?.syllabus) ? course.syllabus : [];
  const totalTopics = syllabus.reduce((s, ch) => s + (Array.isArray(ch.topics) ? ch.topics.length : 0), 0);
  const lessonVideos =
    course?.lessonVideos && typeof course.lessonVideos === 'object' ? Object.keys(course.lessonVideos) : [];
  const reasons = [];
  if (!course || course.status !== 'published') reasons.push('دوره هنوز منتشر نشده است');
  if (course?.reviewStatus === 'rejected') reasons.push('دوره در بازبینی رد شده است');
  if (!course?.title?.trim()) reasons.push('عنوان دوره کامل نیست');
  if (!course?.desc?.trim()) reasons.push('توضیحات دوره کامل نیست');
  if (totalTopics === 0) reasons.push('سرفصل‌های دوره تعریف نشده است');
  const checkoutAllowed = reasons.length === 0;
  const requiresRecordedVideos =
    course?.deliveryType !== 'حضوری' && course?.deliveryType !== 'برخط' && course?.deliveryType !== 'ترکیبی';
  const uploadedVideosCount = lessonVideos.length;
  const partialUpload = requiresRecordedVideos && totalTopics > 0 && uploadedVideosCount > 0 && uploadedVideosCount < totalTopics;
  const incompleteVideos = requiresRecordedVideos && (uploadedVideosCount === 0 || (totalTopics > 0 && uploadedVideosCount < totalTopics));
  const isPresale = checkoutAllowed && (Boolean(course.isPresale) || incompleteVideos);
  const readinessStatus = !checkoutAllowed ? 'not_ready' : isPresale ? 'presale' : 'ready';
  const videoCoveragePct = totalTopics > 0 ? Math.min(100, Math.round((uploadedVideosCount / totalTopics) * 100)) : 0;
  return {
    ready: checkoutAllowed,
    checkoutAllowed,
    isPresale,
    partialUpload,
    readinessStatus,
    totalTopics,
    uploadedVideosCount,
    missingVideosCount: Math.max(0, totalTopics - uploadedVideosCount),
    videoCoveragePct,
    expectedReadyAt: course?.expectedReadyAt || null,
    reasons,
    policies: course?.policies || DEFAULT_COURSE_POLICIES,
  };
}

// Entitlement Engine (Phase 16): additive, append-only audit log of every
// grant of course access and why it happened. This NEVER replaces
// db.enrollments -- every existing page (LMS player, dashboard, bootstrap)
// keeps reading db.enrollments exactly as before. This only adds a
// traceable record of the source alongside it, so "why does this user have
// access to this course" always has a real answer.
function grantCourseEntitlements(userId, courseIds, source, sourceRef) {
  if (!userId || !Array.isArray(courseIds) || courseIds.length === 0) return;
  const existing = db.enrollments[userId] || [];
  db.enrollments[userId] = Array.from(new Set([...existing, ...courseIds]));
  const grantedAt = new Date().toISOString();
  for (const courseId of courseIds) {
    db.entitlements.push({
      id: `ent-${Date.now()}-${courseId}`,
      userId,
      courseId,
      source,
      sourceRef,
      grantedAt,
    });
  }
}

// Phase 19: the real, single check for "is this person actually allowed
// into this course's learning environment" -- admin, the course's own
// instructor (so they can preview their own content), or a user with a
// real enrollment grant in db.enrollments (set by grantCourseEntitlements
// on successful payment, removed on refund -- see the refund route). This
// is deliberately the same source of truth every other page already reads,
// not a new, possibly-inconsistent access list.
function hasLmsAccess(user, course) {
  if (!course) return false;
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (course.ownerId && course.ownerId === user.id) return true;
  const enrolled = db.enrollments?.[user.id] || [];
  return enrolled.includes(course.id);
}

// Phase 17: Order domain. Every paid order gets a real, sequential invoice
// number stamped once -- the order record itself IS the invoice (no
// separate table), so "my invoices" is just "my paid orders".
function nextInvoiceNumber() {
  const existing = (db.orders || []).map((o) => o.invoiceNumber).filter(Boolean);
  let maxSeq = 0;
  existing.forEach((num) => {
    const match = /^INV-1405-(\d+)$/.exec(num || '');
    if (match) maxSeq = Math.max(maxSeq, Number(match[1]));
  });
  return `INV-1405-${String(maxSeq + 1).padStart(5, '0')}`;
}

// A non-course entitlement (currently just mentor sessions) still goes
// through the same append-only audit log as course access, so "why does
// this user have this" always has one real answer regardless of product
// type -- see "Source همیشه قابل Audit باشد" in the spec.
function grantEntitlement(userId, { type, refId, source, sourceRef }) {
  if (!userId || !refId) return;
  db.entitlements.push({
    id: `ent-${Date.now()}-${refId}`,
    userId,
    type,
    refId,
    source,
    sourceRef,
    grantedAt: new Date().toISOString(),
  });
}

// Revoking is the mirror of granting: an append-only log entry, never a
// deletion of the original grant -- so a refund never erases the history
// of what happened, only marks it reversed.
function revokeEntitlements(userId, predicate, revokedBy) {
  const revokedAt = new Date().toISOString();
  (db.entitlements || [])
    .filter((e) => e.userId === userId && !e.revokedAt && predicate(e))
    .forEach((e) => {
      e.revokedAt = revokedAt;
      e.revokedBy = revokedBy;
    });
}

// Phase 18: Instructor Revenue Network. Who owns a given order item, by the
// real record it points to -- a course/package/mentor-session with no real
// owner (e.g. a legacy admin-created course with no ownerId) earns no
// instructor share; the platform keeps it, and no fake payee is invented.
function resolveItemInstructorId(item) {
  if (item.type === 'course') {
    return db.courses.find((c) => c.id === item.refId)?.ownerId || null;
  }
  if (item.type === 'package') {
    return (db.packages || []).find((p) => p.id === item.refId)?.ownerId || null;
  }
  if (item.type === 'mentor-session') {
    return (db.mentorSessions || []).find((s) => s.id === item.refId)?.mentorId || null;
  }
  return null;
}

// Computed once, right when an order is marked paid. Uses the real
// order.items added in Phase 17, so the same discount already applied to
// the order is applied per item here too (course-cart orders only -- the
// package/mentor-session orders already have a single item at the full
// order total). Every entry is append-only and auditable: who, how much,
// what percent, and from which real order.
function recordSaleEarnings(order) {
  const sharePercent = Number(db.siteSettings?.defaultInstructorSharePercent);
  const pct = Number.isFinite(sharePercent) ? sharePercent : 70;
  const discountPct = Number(order.discountPercent) || 0;
  const createdAt = new Date().toISOString();

  for (const item of order.items || []) {
    const instructorId = resolveItemInstructorId(item);
    if (!instructorId) continue; // no real owner -> platform keeps it, nothing to log
    const gross = Math.round((Number(item.unitPriceToman) || 0) * (Number(item.qty) || 1) * (1 - discountPct / 100));
    if (gross <= 0) continue;
    const instructorAmount = Math.round((gross * pct) / 100);
    db.instructorEarnings.push({
      id: `earn-${Date.now()}-${item.refId}`,
      instructorId,
      orderId: order.id,
      itemType: item.type,
      itemRefId: item.refId,
      itemTitle: item.title,
      grossAmountToman: gross,
      sharePercent: pct,
      instructorAmountToman: instructorAmount,
      platformAmountToman: gross - instructorAmount,
      source: 'sale',
      settled: false,
      createdAt,
    });
  }

  // Referral commission: a real instructor/admin's own link led to this
  // sale. Self-referral and a referral code that isn't a real user are
  // both silently ignored rather than guessed at.
  if (order.referralCode && order.referralCode !== order.userId) {
    const referrer = db.users.find(
      (u) => u.id === order.referralCode && (u.role === 'instructor' || u.role === 'admin')
    );
    if (referrer) {
      const referralPct = Number(db.siteSettings?.referralCommissionPercent);
      const rPct = Number.isFinite(referralPct) ? referralPct : 5;
      const gross = Number(order.totalAmount) || 0;
      const referralAmount = Math.round((gross * rPct) / 100);
      if (referralAmount > 0) {
        db.instructorEarnings.push({
          id: `earn-${Date.now()}-ref-${order.id}`,
          instructorId: referrer.id,
          orderId: order.id,
          itemType: 'referral',
          itemRefId: order.id,
          itemTitle: 'پورسانت معرفی',
          grossAmountToman: gross,
          sharePercent: rPct,
          instructorAmountToman: referralAmount,
          platformAmountToman: gross - referralAmount,
          source: 'referral',
          settled: false,
          createdAt,
        });
      }
    }
  }
}

// Certificate verification (GET /api/certificates/verify/:code) is a public trust
// feature -- a code must uniquely identify one certificate, or verifying it
// can surface a different, unrelated person's name and course. The old
// generator (`Math.floor(2000 + Math.random() * 7999)`) drew from only
// ~8000 values with no uniqueness check, so collisions were a near-certainty
// well before 100 real certificates existed. Always pick the next free
// number in sequence instead -- guaranteed unique, and still falls back to
// retrying with a fresh random candidate in the (practically unreachable)
// case the sequence number is somehow already taken.
function generateUniqueCertificateCode() {
  const existing = new Set((db.certificates || []).map((c) => c.code));
  let maxSeq = 1000;
  existing.forEach((code) => {
    const match = /^PA-1405-(\d+)$/.exec(code || '');
    if (match) maxSeq = Math.max(maxSeq, Number(match[1]));
  });
  let candidate = `PA-1405-${maxSeq + 1}`;
  let attempts = 0;
  while (existing.has(candidate) && attempts < 20) {
    candidate = `PA-1405-${maxSeq + 1 + Math.floor(Math.random() * 10000)}`;
    attempts += 1;
  }
  return candidate;
}

// ==================== Phase 1: Plusma Skill Graph helpers ====================
function slugifyUsername(input) {
  const base = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'user';
}

function uniqueUsername(candidate, excludeUserId) {
  let username = slugifyUsername(candidate);
  let suffix = 1;
  const taken = (name) =>
    Object.entries(db.professionalProfiles || {}).some(
      ([uid, p]) => uid !== excludeUserId && p.username === name
    );
  while (taken(username)) {
    suffix += 1;
    username = `${slugifyUsername(candidate)}-${suffix}`;
  }
  return username;
}

const DEFAULT_PROFILE_VISIBILITY = {
  phone: 'private',
  email: 'private',
  resume: 'private',
  portfolio: 'public',
  employmentStatus: 'public',
  salaryExpectation: 'private',
};

function getOrCreateProfile(user) {
  if (!db.professionalProfiles) db.professionalProfiles = {};
  let profile = db.professionalProfiles[user.id];
  if (!profile) {
    profile = {
      username: uniqueUsername(user.name || user.email.split('@')[0], user.id),
      headline: '',
      bio: '',
      location: '',
      employmentStatus: '',
      avatarUrl: '',
      links: {},
      visibility: { ...DEFAULT_PROFILE_VISIBILITY },
      talentPoolOptIn: false,
      createdAt: new Date().toISOString(),
    };
    db.professionalProfiles[user.id] = profile;
    saveDb();
  }
  return profile;
}

// Evidence-based skill levels derived from real course completion + quiz
// scores already stored in db.progress / db.quizResults -- never fabricated.
function getDerivedSkills(userId) {
  const courseSkills = db.courseSkills || {};
  const quizResults = db.quizResults?.[userId] || {};
  const progress = db.progress?.[userId] || {};
  const skillLevels = new Map(); // skillId -> { total, count, sources: Set }

  const addEvidence = (skillId, level, source) => {
    const entry = skillLevels.get(skillId) || { total: 0, count: 0, sources: new Set() };
    entry.total += level;
    entry.count += 1;
    entry.sources.add(source);
    skillLevels.set(skillId, entry);
  };

  Object.entries(progress).forEach(([courseId, pct]) => {
    if (Number(pct) < 100) return;
    const skillIds = courseSkills[courseId] || [];
    const quiz = quizResults[courseId];
    const level = quiz ? Math.round((quiz.score / 10) * 10) / 10 : 6;
    skillIds.forEach((skillId) => addEvidence(skillId, level, 'course'));
  });

  // Phase 8: Assessment Center results are real, standalone evidence --
  // a passed assessment contributes to the same skill levels as a course,
  // never stored as a level itself, always recomputed from score/total.
  const assessmentsById = Object.fromEntries((db.assessments || []).map((a) => [a.id, a]));
  const assessmentResults = db.assessmentResults?.[userId] || {};
  Object.entries(assessmentResults).forEach(([assessmentId, result]) => {
    if (!result?.passed) return;
    const assessment = assessmentsById[assessmentId];
    if (!assessment) return;
    const level = Math.round((result.score / result.total) * 10 * 10) / 10;
    (assessment.skillIds || []).forEach((skillId) => addEvidence(skillId, level, 'assessment'));
  });

  // Phase 20: Plusma Lab scenario exercises. Only a REVIEWED submission with
  // a real instructor-given skillLevel contributes -- never the submission
  // itself, and never before a human has actually looked at it. This is
  // deliberately the only evidence source in the whole Skill Graph that
  // isn't auto-graded: a human attests to it, which is exactly the point of
  // a practical/scenario exercise a multiple-choice quiz can't capture.
  const labExercisesById = Object.fromEntries((db.labExercises || []).map((e) => [e.id, e]));
  (db.labSubmissions || [])
    .filter((s) => s.userId === userId && s.status === 'reviewed' && typeof s.skillLevel === 'number')
    .forEach((s) => {
      const exercise = labExercisesById[s.exerciseId];
      if (!exercise) return;
      (exercise.skillIds || []).forEach((skillId) => addEvidence(skillId, s.skillLevel, 'lab'));
    });

  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  return Array.from(skillLevels.entries())
    .filter(([skillId]) => skillsById[skillId])
    .map(([skillId, { total, count, sources }]) => ({
      skillId,
      name: skillsById[skillId].name,
      category: skillsById[skillId].category,
      level: Math.round((total / count) * 10) / 10,
      evidence: Array.from(sources).sort().join('+'),
    }));
}

// Phase 3: badges are never stored/fabricated -- they are computed on every
// request from the same evidence-based derived skills used by the Skill Graph
// and Career pages. A badge appears the moment real evidence crosses the bar,
// and disappears automatically if that evidence is ever revoked.
const BADGE_LEVEL_THRESHOLD = 8;
function getEarnedBadges(derivedSkills) {
  return derivedSkills
    .filter((s) => s.level >= BADGE_LEVEL_THRESHOLD)
    .map((s) => ({ id: `badge-${s.skillId}`, skillId: s.skillId, title: s.name, level: s.level }));
}

function sanitizePortfolioItem(item) {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    link: item.link || '',
    courseId: item.courseId || null,
    createdAt: item.createdAt,
  };
}

function buildPublicProfile(user, profile, viewerRole) {
  const vis = { ...DEFAULT_PROFILE_VISIBILITY, ...(profile.visibility || {}) };
  const canSeeEmployerFields = viewerRole === 'employer' || viewerRole === 'admin';
  const fieldAllowed = (setting) => setting === 'public' || (setting === 'employers' && canSeeEmployerFields);

  const enrolledIds = db.enrollments?.[user.id] || [];
  const completedCourses = enrolledIds
    .filter((courseId) => (db.progress?.[user.id]?.[courseId] || 0) >= 100)
    .map((courseId) => db.courses.find((c) => c.id === courseId))
    .filter(Boolean)
    .map((c) => ({ id: c.id, title: c.title, deptLabel: c.deptLabel, cert: c.cert }));

  const userCertificates = (db.certificates || []).filter(
    (cert) => (cert.userId ? cert.userId === user.id : cert.studentName === user.name)
  );

  const derivedSkills = getDerivedSkills(user.id);

  return {
    username: profile.username,
    name: user.name,
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    avatarUrl: profile.avatarUrl,
    links: profile.links || {},
    employmentStatus: fieldAllowed(vis.employmentStatus) ? profile.employmentStatus : null,
    phone: fieldAllowed(vis.phone) ? user.phone || '' : null,
    email: fieldAllowed(vis.email) ? user.email : null,
    skills: derivedSkills,
    completedCourses,
    certificates: userCertificates.map((c) => ({ code: c.code, courseTitle: c.courseTitle, issueDate: c.issueDate, status: c.status })),
    // Phase 3: Plusma Lab -- evidence-based badges + user-submitted real portfolio items.
    badges: getEarnedBadges(derivedSkills),
    portfolioItems: (profile.portfolioItems || []).map(sanitizePortfolioItem),
    // Phase 5: community reputation, derived live from real helpful marks.
    reputation: getReputationForUser(user.id),
  };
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

// /uploads is served statically (express.static below), so any file type
// accepted here is directly reachable by URL. Restrict to real media types
// only -- SVG is deliberately excluded even though it is an "image" mimetype,
// since an SVG can embed <script> and would execute as stored XSS on this
// origin (where the auth token lives in localStorage). Both the claimed
// mimetype and the file extension must agree with the same category, so a
// file can't slip through by spoofing one but not the other.
const ALLOWED_MEDIA_TYPES = {
  image: { mimePrefix: 'image/', extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'] },
  audio: { mimePrefix: 'audio/', extensions: ['.mp3', '.wav', '.ogg', '.m4a', '.aac'] },
  video: { mimePrefix: 'video/', extensions: ['.mp4', '.webm', '.mov', '.m4v'] },
};

function mediaUploadFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const matches = Object.values(ALLOWED_MEDIA_TYPES).some(
    (category) => mime.startsWith(category.mimePrefix) && category.extensions.includes(ext)
  );
  if (!matches) {
    const err = new Error('فقط فایل های تصویر، صوت یا ویدئوی مجاز (jpg, png, gif, webp, mp3, wav, mp4, webm, ...) قابل بارگذاری هستند.');
    err.isClientValidationError = true;
    return cb(err);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: mediaUploadFileFilter,
});

// Phase 19: a separate multer instance that writes into LESSON_VIDEOS_DIR
// (private, not statically served) instead of UPLOADS_DIR (public). Video
// files only, up to 1GB -- a real recorded lesson can run well past the
// 200MB limit used for preview clips and media-library assets.
const lessonVideoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, LESSON_VIDEOS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.mp4';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

function lessonVideoFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const { mimePrefix, extensions } = ALLOWED_MEDIA_TYPES.video;
  if (!mime.startsWith(mimePrefix) || !extensions.includes(ext)) {
    const err = new Error('فقط فایل ویدئویی معتبر (mp4, webm, mov, m4v) برای ویدیوی درس قابل بارگذاری است.');
    err.isClientValidationError = true;
    return cb(err);
  }
  cb(null, true);
}

const lessonVideoUpload = multer({
  storage: lessonVideoStorage,
  limits: { fileSize: 1024 * 1024 * 1024 },
  fileFilter: lessonVideoFileFilter,
});

// Phase 20: Plusma Lab submission attachments -- a real deliverable the
// student is submitting for review (a checklist photo, an Excel sheet, a
// report), so document types matter here in a way they don't for the
// general media-library upload above (which is just images/audio/video for
// site content).
const labSubmissionStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, LAB_SUBMISSIONS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const ALLOWED_LAB_SUBMISSION_TYPES = {
  image: { mimePrefix: 'image/', extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'] },
  pdf: { mimePrefix: 'application/pdf', extensions: ['.pdf'] },
  docx: {
    mimePrefix: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extensions: ['.docx'],
  },
  xlsx: {
    mimePrefix: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
  },
};

function labSubmissionFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const matches = Object.values(ALLOWED_LAB_SUBMISSION_TYPES).some(
    (category) => mime.startsWith(category.mimePrefix) && category.extensions.includes(ext)
  );
  if (!matches) {
    const err = new Error('فقط فایل تصویر، PDF، Word (docx) یا Excel (xlsx) برای تمرین آزمایشگاه قابل بارگذاری است.');
    err.isClientValidationError = true;
    return cb(err);
  }
  cb(null, true);
}

const labSubmissionUpload = multer({
  storage: labSubmissionStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: labSubmissionFileFilter,
});

// Phase 24: Knowledge Hub / Resource Library uploads -- real reference
// documents (guides, slide decks, spreadsheets), not media-library assets.
const resourceStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESOURCES_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const ALLOWED_RESOURCE_TYPES = {
  pdf: { mimePrefix: 'application/pdf', extensions: ['.pdf'] },
  docx: {
    mimePrefix: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extensions: ['.docx'],
  },
  xlsx: {
    mimePrefix: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
  },
  pptx: {
    mimePrefix: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extensions: ['.pptx'],
  },
  image: { mimePrefix: 'image/', extensions: ['.jpg', '.jpeg', '.png', '.webp'] },
};

function resourceFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const matches = Object.values(ALLOWED_RESOURCE_TYPES).some(
    (category) => mime.startsWith(category.mimePrefix) && category.extensions.includes(ext)
  );
  if (!matches) {
    const err = new Error('فقط فایل PDF، Word (docx)، Excel (xlsx)، PowerPoint (pptx) یا تصویر قابل بارگذاری در کتابخانه منابع است.');
    err.isClientValidationError = true;
    return cb(err);
  }
  cb(null, true);
}

const resourceUpload = multer({
  storage: resourceStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: resourceFileFilter,
});

// Allowed cross-origin callers for the API. Auth here is a Bearer token
// from localStorage, not a cookie, so an open CORS policy can't be used to
// silently ride a logged-in user's session the way cookie-based CSRF would
// -- a third-party page still can't read another origin's localStorage.
// Still, restrict to known origins rather than reflecting every Origin
// header, as least-privilege default; override via ACADEMY_ALLOWED_ORIGINS
// (comma-separated) if another origin genuinely needs direct API access.
const IS_PROD = process.env.NODE_ENV === 'production';
const DEFAULT_ALLOWED_ORIGINS = ['https://academy.plusmaco.ir'];
const ALLOWED_ORIGINS = (process.env.ACADEMY_ALLOWED_ORIGINS
  ? process.env.ACADEMY_ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
  : DEFAULT_ALLOWED_ORIGINS);
const LOCAL_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const app = express();
app.use(
  cors({
    origin(origin, cb) {
      // No Origin header (same-origin requests, curl, server-to-server,
      // health checks) is always allowed; it's cross-origin browser
      // requests this is meant to restrict. Outside production, also allow
      // any localhost/127.0.0.1 port -- Vite's dev server port varies
      // (multiple local previews run side by side on different ports), so
      // pinning one exact port would break local testing for no real
      // security benefit (there's no production data to protect there).
      if (!origin || ALLOWED_ORIGINS.includes(origin) || (!IS_PROD && LOCAL_ORIGIN_RE.test(origin))) {
        return cb(null, true);
      }
      const err = new Error('این خاستگاه مجاز به دسترسی نیست.');
      err.isClientValidationError = true;
      err.statusCode = 403;
      cb(err);
    },
  })
);
// Baseline security headers on every response. Most importantly
// X-Content-Type-Options, so a browser never MIME-sniffs a file under
// /uploads into executing as HTML regardless of its real Content-Type.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Phase 23: keeps each session's "آخرین فعالیت" honest -- touched on real
// authenticated traffic, not a fake heartbeat. Throttled to at most once a
// minute per session so an active user's every API call doesn't force a
// disk write of db.json.
const SESSION_TOUCH_THROTTLE_MS = 60 * 1000;
app.use((req, _res, next) => {
  const user = extractAuthUser(req);
  if (user?.jti) {
    const session = (db.sessions || []).find((s) => s.id === user.jti);
    if (session && !session.revokedAt) {
      const since = Date.now() - new Date(session.lastSeenAt).getTime();
      session.lastSeenAt = new Date().toISOString();
      if (since > SESSION_TOUCH_THROTTLE_MS) saveDb();
    }
  }
  next();
});

// Health
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'plusma-academy-api',
    dbMode: dbAdapter.mode,
    payment: getPaymentConfig(),
    otp: getOtpConfig(),
    counts: {
      courses: db.courses.length,
      articles: db.articles.length,
      podcasts: db.podcasts.length,
      videos: db.videos.length,
      jobs: (db.jobs || []).length,
    },
  });
});

// Public Bootstrap
app.get('/api/bootstrap', (req, res) => {
  const user = extractAuthUser(req);
  const enrolledIds = user ? db.enrollments[user.id] || [] : [];
  const lessonProgress = user ? db.progress[user.id] || {} : {};

  res.json({
    courses: db.courses
      .filter((c) => c.status !== 'pending')
      .map((c) => {
        const readiness = evaluateCourseReadiness(c);
        return { ...c, readiness, isPresale: readiness.isPresale, policies: readiness.policies };
      }),
    podcasts: db.podcasts,
    videos: db.videos,
    articles: db.articles.filter((a) => a.published),
    jobs: (db.jobs || []).filter((j) => j.status === 'active'),
    siteSettings: db.siteSettings,
    payment: getPaymentConfig(),
    otp: getOtpConfig(),
    user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone || '', role: user.role } : null,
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
  const sessionId = createSession(found.id, req);
  saveDb();
  const token = signToken({ id: found.id, name: found.name, email: found.email, phone: found.phone || '', role: found.role, jti: sessionId });
  res.json({
    token,
    user: { id: found.id, name: found.name, email: found.email, phone: found.phone || '', role: found.role },
    enrolledIds: db.enrollments[found.id] || [],
    lessonProgress: db.progress[found.id] || {},
  });
});

app.post('/api/auth/register', authRateLimit, (req, res) => {
  const { name, email, password, role, phone } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!name?.trim() || !cleanEmail || String(password || '').length < 6) {
    return res.status(400).json({ error: 'نام، ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری الزامی است.' });
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'این ایمیل قبلا ثبت شده است.' });
  }
  // Never allow self-registration as admin
  const safeRole = role === 'instructor' ? 'instructor' : role === 'employer' ? 'employer' : 'student';
  const newUser = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    phone: String(phone || '').trim(),
    role: safeRole,
    passwordHash: hashPassword(String(password)),
  };
  db.users.push(newUser);
  const sessionId = createSession(newUser.id, req);
  saveDb();
  const token = signToken({ id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: newUser.role, jti: sessionId });
  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: newUser.role },
    enrolledIds: [],
    lessonProgress: {},
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: { id: req.user.id, name: req.user.name, email: req.user.email, phone: req.user.phone || '', role: req.user.role },
    enrolledIds: db.enrollments[req.user.id] || [],
    lessonProgress: db.progress[req.user.id] || {},
  });
});

// Phase 23: revokes the session tied to the token the person is actually
// logging out with, so a token that leaks after this point (e.g. from a
// shared/public computer) is already dead, not just forgotten client-side.
app.post('/api/auth/logout', requireAuth, (req, res) => {
  if (req.user.jti) {
    const session = (db.sessions || []).find((s) => s.id === req.user.jti);
    if (session) {
      session.revokedAt = new Date().toISOString();
      saveDb();
    }
  }
  res.json({ ok: true });
});

// ==================== Phase 23: Account Center + Device Management ====================
// A real session list -- every row here came from an actual login
// (createSession), never a fabricated placeholder device. Revoked sessions
// are left out: "active sessions" means still-active.
app.get('/api/me/sessions', requireAuth, (req, res) => {
  const sessions = (db.sessions || [])
    .filter((s) => s.userId === req.user.id && !s.revokedAt)
    .sort((a, b) => new Date(b.lastSeenAt) - new Date(a.lastSeenAt))
    .map((s) => ({
      id: s.id,
      deviceLabel: s.deviceLabel,
      ip: s.ip,
      createdAt: s.createdAt,
      lastSeenAt: s.lastSeenAt,
      current: s.id === req.user.jti,
    }));
  res.json({ sessions });
});

// Remote sign-out of one specific device/session. Ownership-checked --
// a person can only revoke their own sessions.
app.delete('/api/me/sessions/:id', requireAuth, (req, res) => {
  const session = (db.sessions || []).find((s) => s.id === req.params.id && s.userId === req.user.id);
  if (!session) return res.status(404).json({ error: 'نشستی با این مشخصات یافت نشد.' });
  session.revokedAt = new Date().toISOString();
  saveDb();
  res.json({ ok: true });
});

// "خروج از سایر دستگاه‌ها" -- revokes every one of this user's other
// active sessions in one action, keeping only the one making this request.
app.post('/api/me/sessions/revoke-others', requireAuth, (req, res) => {
  let count = 0;
  for (const s of db.sessions || []) {
    if (s.userId === req.user.id && !s.revokedAt && s.id !== req.user.jti) {
      s.revokedAt = new Date().toISOString();
      count += 1;
    }
  }
  if (count > 0) saveDb();
  res.json({ ok: true, revokedCount: count });
});

app.post('/api/auth/otp/send', authRateLimit, async (req, res) => {
  try {
    const result = await sendOtpCode(req.body?.phone);
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    res.json({
      ok: true,
      phone: result.phone,
      provider: result.provider,
      expiresInSec: result.expiresInSec,
      ...(result.devCode ? { devCode: result.devCode } : {}),
    });
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'خطا در ارسال پیامک کد تایید' });
  }
});

app.post('/api/auth/otp/verify', authRateLimit, (req, res) => {
  const { phone, code, name, role } = req.body || {};
  const check = verifyOtpCode(phone, code);
  if (!check.ok) {
    return res.status(check.status || 400).json({ error: check.error });
  }

  let found = db.users.find((u) => u.phone === check.phone);
  if (!found) {
    const safeRole = role === 'instructor' ? 'instructor' : role === 'employer' ? 'employer' : 'student';
    found = {
      id: `u-${Date.now()}`,
      name: String(name || '').trim() || `کاربر ${check.phone.slice(-4)}`,
      email: `${check.phone}@mobile.plusmaacademy.ir`,
      phone: check.phone,
      role: safeRole,
      passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
    };
    db.users.push(found);
  }

  const sessionId = createSession(found.id, req);
  saveDb();
  const token = signToken({ id: found.id, name: found.name, email: found.email, phone: found.phone || '', role: found.role, jti: sessionId });
  res.json({
    token,
    user: { id: found.id, name: found.name, email: found.email, phone: found.phone || '', role: found.role },
    enrolledIds: db.enrollments[found.id] || [],
    lessonProgress: db.progress[found.id] || {},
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
  const readiness = evaluateCourseReadiness(found);
  res.json({
    course: {
      ...found,
      readiness,
      isPresale: readiness.isPresale,
      policies: readiness.policies,
    },
  });
});

app.post('/api/courses', requireRole('instructor', 'admin'), (req, res) => {
  const payload = req.body || {};
  if (!payload.title?.trim() || !payload.desc?.trim()) {
    return res.status(400).json({ error: 'عنوان و توضیح دوره الزامی است.' });
  }
  const isAdmin = req.user.role === 'admin';
  const published = isAdmin && payload.status === 'published';
  const course = {
    ...payload,
    id: payload.id || `course-${Date.now()}`,
    ownerId: req.user.id,
    instructorName: payload.instructorName || req.user.name,
    status: published ? 'published' : 'pending',
    // Phase 22: Content Approval Workflow. This tracks the review of the
    // course independently of `status` above (which every existing page
    // already reads for public visibility and must keep meaning exactly
    // what it always has: 'pending' = not public, 'published' = public).
    // An admin creating a course directly is both the author and the
    // approver, so it starts already approved; an instructor's course
    // starts as a private draft until they explicitly submit it.
    reviewStatus: published ? 'approved' : 'draft',
    reviewHistory: [],
    salesCount: 0,
  };
  db.courses.unshift(course);
  saveDb();
  res.status(201).json({ course });
});

// Phase 22: instructor explicitly asks for their new course to be
// reviewed. Deliberately scoped to a brand-new course only (status still
// 'pending', never submitted before or previously rejected) -- re-review
// of an already-published course's later edits is course
// versioning/update-policy territory, a separate, not-yet-built area.
app.post('/api/instructor/courses/:id/submit-for-review', requireRole('instructor', 'admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مجوز ارسال این دوره برای بررسی را ندارید.' });
  }
  if (course.status === 'published') {
    return res.status(409).json({ error: 'این دوره قبلا منتشر شده است.' });
  }
  if (course.reviewStatus === 'submitted') {
    return res.status(409).json({ error: 'این دوره قبلا برای بررسی ارسال شده و در انتظار نتیجه است.' });
  }
  course.reviewStatus = 'submitted';
  course.submittedAt = new Date().toISOString();
  course.rejectionReason = '';
  saveDb();
  res.json({ course });
});

// Phase 22: the one real admin decision point -- approve publishes the
// course through the exact same `status` field every other page already
// reads; reject leaves status alone (so the course stays non-public,
// consistent with how `status !== 'pending'` is read everywhere else) and
// records a real reason the instructor can act on and resubmit against.
app.patch('/api/admin/courses/:id/review', requireRole('admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  const { decision, reason } = req.body || {};
  if (!['approve', 'reject'].includes(decision)) {
    return res.status(400).json({ error: 'تصمیم نامعتبر است.' });
  }
  if (decision === 'reject' && !String(reason || '').trim()) {
    return res.status(400).json({ error: 'برای رد درخواست، ذکر دلیل الزامی است.' });
  }
  const entry = {
    decision,
    reason: decision === 'reject' ? String(reason).trim().slice(0, 1000) : '',
    reviewedBy: req.user.id,
    reviewedAt: new Date().toISOString(),
  };
  course.reviewHistory = course.reviewHistory || [];
  course.reviewHistory.push(entry);

  if (decision === 'approve') {
    course.status = 'published';
    course.reviewStatus = 'approved';
    course.rejectionReason = '';
    notifyUser(course.ownerId, {
      type: 'course-approved',
      title: `دوره «${course.title}» تایید و منتشر شد`,
      body: 'دوره شما پس از بررسی تیم آکادمی تایید شد و اکنون در کاتالوگ عمومی قابل مشاهده است.',
      link: '/instructor-portal',
    });
  } else {
    course.reviewStatus = 'rejected';
    course.rejectionReason = entry.reason;
    notifyUser(course.ownerId, {
      type: 'course-rejected',
      title: `دوره «${course.title}» نیاز به اصلاح دارد`,
      body: entry.reason,
      link: '/instructor-portal',
    });
  }
  saveDb();
  res.json({ course });
});

app.get('/api/admin/courses/pending-review', requireRole('admin'), (_req, res) => {
  const pending = db.courses
    .filter((c) => c.reviewStatus === 'submitted')
    .sort((a, b) => new Date(a.submittedAt || 0) - new Date(b.submittedAt || 0));
  res.json({ courses: pending });
});

// Admin Users Management (multi-admin CRUD; no auto-created hardcoded admin)

app.get('/api/admin/users', requireRole('admin'), (_req, res) => {
  const admins = db.users
    .filter((u) => u.role === 'admin')
    .map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
  res.json({ admins });
});

app.post('/api/admin/users', requireRole('admin'), (req, res) => {
  const { name, email, password } = req.body || {};
  const cleanEmail = String(email || '').trim();
  const cleanName = String(name || '').trim() || cleanEmail;
  const cleanPass = String(password || '');
  if (!cleanEmail || cleanPass.length < 6) {
    return res.status(400).json({ error: 'نام کاربری و رمز عبور (حداقل ۶ نویسه) الزامی است.' });
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail.toLowerCase())) {
    return res.status(409).json({ error: 'این نام کاربری قبلا ثبت شده است.' });
  }
  const created = {
    id: 'u-adm-' + Date.now(),
    name: cleanName,
    email: cleanEmail,
    role: 'admin',
    passwordHash: hashPassword(cleanPass),
  };
  db.users.push(created);
  saveDb();
  res.status(201).json({ admin: { id: created.id, name: created.name, email: created.email, role: created.role } });
});

app.patch('/api/admin/users/:id/password', requireRole('admin'), (req, res) => {
  const { password } = req.body || {};
  if (String(password || '').length < 6) {
    return res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۶ نویسه باشد.' });
  }
  const target = db.users.find((u) => u.id === req.params.id && u.role === 'admin');
  if (!target) return res.status(404).json({ error: 'مدیر یافت نشد.' });
  target.passwordHash = hashPassword(String(password));
  saveDb();
  res.json({ ok: true });
});

app.delete('/api/admin/users/:id', requireRole('admin'), (req, res) => {
  const admins = db.users.filter((u) => u.role === 'admin');
  if (admins.length <= 1) return res.status(400).json({ error: 'حداقل یک مدیر باید باقی بماند.' });
  const target = db.users.find((u) => u.id === req.params.id && u.role === 'admin');
  if (!target) return res.status(404).json({ error: 'مدیر یافت نشد.' });
  if (target.email.toLowerCase() === 'amir') return res.status(400).json({ error: 'مدیر اصلی قابل حذف نیست.' });
  db.users = db.users.filter((u) => u.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

// Instructor own courses
app.get('/api/instructor/courses', requireRole('instructor', 'admin'), (req, res) => {
  const mine =
    req.user.role === 'admin'
      ? db.courses
      : db.courses.filter((c) => c.ownerId === req.user.id || c.status !== 'pending');
  res.json({ courses: mine });
});

// ==================== LESSON VIDEO SECURITY (Phase 19) ====================
// Real per-lesson video, delivered only through a short-lived signed URL --
// never a public /uploads path. See hasLmsAccess above and LESSON_VIDEOS_DIR
// at the top of this file for the two halves of this design. This is a
// honest, practical deterrent (no public link, no permanent link, no
// download without devtools), not real DRM -- nothing here claims to stop
// screen recording or a determined technical user, and the admin-facing
// copy for this feature says so explicitly.
function lessonKeyExists(course, lessonKey) {
  const [ci, ti] = String(lessonKey || '').split('-').map(Number);
  const chapter = course.syllabus?.[ci];
  return Boolean(chapter && chapter.topics && chapter.topics[ti] !== undefined);
}

function courseOwnedBy(course, user) {
  return user.role === 'admin' || (course.ownerId && course.ownerId === user.id);
}

app.post(
  '/api/instructor/courses/:courseId/lessons/:lessonKey/video',
  requireRole('instructor', 'admin'),
  lessonVideoUpload.single('file'),
  (req, res) => {
    const course = db.courses.find((c) => c.id === req.params.courseId);
    if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
    if (!courseOwnedBy(course, req.user)) {
      return res.status(403).json({ error: 'شما مالک این دوره نیستید.' });
    }
    if (!lessonKeyExists(course, req.params.lessonKey)) {
      return res.status(400).json({ error: 'این درس در سرفصل دوره یافت نشد.' });
    }
    if (!req.file) return res.status(400).json({ error: 'فایلی ارسال نشده است.' });

    if (!course.lessonVideos) course.lessonVideos = {};
    const previous = course.lessonVideos[req.params.lessonKey];
    course.lessonVideos[req.params.lessonKey] = {
      fileId: req.file.filename,
      originalName: req.file.originalname,
      uploadedAt: new Date().toISOString(),
    };
    saveDb();

    // Clean up the replaced file only after the new path is saved, so a
    // crash mid-request never leaves the lesson with no playable video.
    if (previous?.fileId) {
      fs.unlink(path.join(LESSON_VIDEOS_DIR, previous.fileId), () => {});
    }

    res.status(201).json({ lessonVideos: course.lessonVideos });
  }
);

app.delete(
  '/api/instructor/courses/:courseId/lessons/:lessonKey/video',
  requireRole('instructor', 'admin'),
  (req, res) => {
    const course = db.courses.find((c) => c.id === req.params.courseId);
    if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
    if (!courseOwnedBy(course, req.user)) {
      return res.status(403).json({ error: 'شما مالک این دوره نیستید.' });
    }
    const existing = course.lessonVideos?.[req.params.lessonKey];
    if (existing?.fileId) {
      fs.unlink(path.join(LESSON_VIDEOS_DIR, existing.fileId), () => {});
      delete course.lessonVideos[req.params.lessonKey];
      saveDb();
    }
    res.json({ lessonVideos: course.lessonVideos || {} });
  }
);

// Issues a short-lived (30 min) signed token scoped to exactly this user +
// course + lesson. Re-checked on every single streaming request below --
// so it is never a permanent link, and it stops working the moment the
// student loses access (e.g. a refund revokes db.enrollments immediately;
// any token already issued simply fails hasLmsAccess on its next request).
app.get('/api/lms/courses/:id/lessons/:lessonKey/video-token', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const lessonVideo = course.lessonVideos?.[req.params.lessonKey];
  if (!lessonVideo) {
    return res.status(404).json({ error: 'برای این درس هنوز ویدیویی بارگذاری نشده است.' });
  }
  const token = signToken(
    { purpose: 'lesson-video', courseId: course.id, lessonKey: req.params.lessonKey, userId: req.user.id },
    30 * 60
  );
  res.json({ token, expiresInSec: 30 * 60 });
});

// The actual stream -- deliberately outside /api (no JSON auth header, a
// <video> tag can't send one) and outside /uploads (no static directory
// listing, no permanent public path). Every request re-verifies the token
// and re-checks the live course/lesson, not just the token's signature, so
// a lesson video removed by its instructor stops streaming immediately
// even against an unexpired token.
app.get('/api/stream/lesson-video', (req, res) => {
  const payload = verifyToken(String(req.query.token || ''));
  if (!payload || payload.purpose !== 'lesson-video') {
    return res.status(401).json({ error: 'توکن پخش نامعتبر یا منقضی شده است.' });
  }
  const course = db.courses.find((c) => c.id === payload.courseId);
  const streamUser = (db.users || []).find((u) => u.id === payload.userId);
  if (!course || !hasLmsAccess(streamUser, course)) {
    return res.status(403).json({ error: 'دسترسی شما به این دوره لغو یا منقضی شده است.' });
  }
  const lessonVideo = course?.lessonVideos?.[payload.lessonKey];
  if (!lessonVideo) return res.status(404).json({ error: 'ویدیو یافت نشد.' });

  const filePath = path.join(LESSON_VIDEOS_DIR, lessonVideo.fileId);
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return res.status(404).json({ error: 'فایل ویدیو روی سرور یافت نشد.' });
  }

  const range = req.headers.range;
  const extMime = { '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/x-m4v' };
  res.setHeader('Content-Type', extMime[path.extname(filePath).toLowerCase()] || 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  // No caching anywhere along the way -- a shared/CDN cache of this
  // response would quietly turn a 30-minute token into a permanent link.
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Content-Disposition', 'inline');

  if (!range) {
    res.setHeader('Content-Length', stat.size);
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  const match = /bytes=(\d*)-(\d*)/.exec(range);
  const start = match && match[1] ? Number(match[1]) : 0;
  const end = match && match[2] ? Number(match[2]) : stat.size - 1;
  if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= stat.size) {
    res.setHeader('Content-Range', `bytes */${stat.size}`);
    return res.status(416).end();
  }
  res.status(206);
  res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
  res.setHeader('Content-Length', end - start + 1);
  fs.createReadStream(filePath, { start, end }).pipe(res);
});

// ==================== PACKAGE ENGINE (Phase 16) ====================
// A package bundles existing real courses at a single combined price, with
// the exact same instructor-submit / admin-approve flow as a single course
// (see POST /api/courses above). No package is public until an admin
// publishes it -- so there is never a half-built or unapproved bundle for
// sale. Purchasing one reuses /api/payments/checkout + /api/payments/verify
// unchanged (see packageId handling there): the resolved course list is
// just a regular multi-course order with a packageId tag for display.
function publicPackageView(pkg) {
  const includedCourses = db.courses.filter((c) => pkg.courseIds.includes(c.id));
  const individualTotal = includedCourses.reduce((s, c) => s + (Number(c.priceNum) || 0), 0);
  return {
    id: pkg.id,
    title: pkg.title,
    type: pkg.type,
    description: pkg.description,
    coverImg: pkg.coverImg,
    instructorName: pkg.instructorName,
    priceNum: pkg.priceNum,
    individualTotal,
    salesCount: pkg.salesCount || 0,
    version: pkg.version || '1.0.0',
    policies: pkg.policies || {
      access: 'دسترسی کامل به دوره‌های بسته پس از تکمیل خرید',
      support: 'پشتیبانی آموزشی در پنل پرسش و پاسخ دوره‌ها',
      updates: 'دریافت رایگان بروزرسانی‌های سرفصل دوره',
      refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
    },
    courses: includedCourses.map((c) => ({ id: c.id, title: c.title, priceNum: c.priceNum, bannerImg: c.bannerImg })),
  };
}

app.get('/api/packages', (_req, res) => {
  const packages = (db.packages || []).filter((p) => p.status === 'published').map(publicPackageView);
  res.json({ packages });
});

app.get('/api/packages/:id', (req, res) => {
  const pkg = (db.packages || []).find((p) => p.id === req.params.id);
  if (!pkg || pkg.status !== 'published') {
    const user = extractAuthUser(req);
    if (!pkg || (user?.role !== 'admin' && user?.id !== pkg.ownerId)) {
      return res.status(404).json({ error: 'بسته یافت نشد.' });
    }
  }
  res.json({ package: publicPackageView(pkg) });
});

app.post('/api/packages', requireRole('instructor', 'admin'), (req, res) => {
  const { title, type, description, coverImg, courseIds } = req.body || {};
  if (!title?.trim() || !description?.trim()) {
    return res.status(400).json({ error: 'عنوان و توضیح بسته الزامی است.' });
  }
  const validCourseIds = Array.isArray(courseIds)
    ? courseIds.filter((id) => db.courses.some((c) => c.id === id && c.status === 'published'))
    : [];
  if (validCourseIds.length < 2) {
    return res.status(400).json({ error: 'بسته باید حداقل شامل ۲ دوره منتشرشده باشد.' });
  }
  const priceNum = Math.max(0, Math.round(Number(req.body?.priceNum) || 0));
  const validTypes = ['bundle', 'career', 'instructor', 'skill', 'corporate'];
  const pkg = {
    id: `pkg-${Date.now()}`,
    title: title.trim(),
    type: validTypes.includes(type) ? type : 'bundle',
    description: description.trim(),
    coverImg: coverImg || '',
    courseIds: validCourseIds,
    priceNum,
    ownerId: req.user.id,
    instructorName: req.user.name,
    status: req.user.role === 'admin' && req.body?.status === 'published' ? 'published' : 'pending',
    salesCount: 0,
    createdAt: new Date().toISOString(),
  };
  db.packages.push(pkg);
  saveDb();
  res.status(201).json({ package: pkg });
});

app.get('/api/instructor/packages', requireRole('instructor', 'admin'), (req, res) => {
  const mine = req.user.role === 'admin' ? db.packages : db.packages.filter((p) => p.ownerId === req.user.id);
  res.json({ packages: mine });
});

app.patch('/api/packages/:id', requireRole('admin'), (req, res) => {
  const idx = (db.packages || []).findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'بسته یافت نشد.' });
  const { status } = req.body || {};
  if (status && ['published', 'pending'].includes(status)) {
    db.packages[idx].status = status;
  }
  saveDb();
  res.json({ package: db.packages[idx] });
});

app.delete('/api/packages/:id', requireRole('admin'), (req, res) => {
  db.packages = (db.packages || []).filter((p) => p.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

app.get('/api/me/packages', requireAuth, (req, res) => {
  const ownedPackageIds = Array.from(
    new Set(
      (db.entitlements || [])
        .filter((e) => e.userId === req.user.id && e.source === 'package')
        .map((e) => e.sourceRef)
    )
  );
  const myEnrolled = new Set(db.enrollments[req.user.id] || []);
  const myProgress = db.progress[req.user.id] || {};
  const packages = ownedPackageIds
    .map((id) => (db.packages || []).find((p) => p.id === id))
    .filter(Boolean)
    .map((pkg) => {
      const courses = db.courses
        .filter((c) => pkg.courseIds.includes(c.id))
        .map((c) => ({ id: c.id, title: c.title, progress: myEnrolled.has(c.id) ? myProgress[c.id] || 0 : 0 }));
      const avgProgress = courses.length
        ? Math.round(courses.reduce((s, c) => s + c.progress, 0) / courses.length)
        : 0;
      return { id: pkg.id, title: pkg.title, type: pkg.type, courses, avgProgress };
    });
  res.json({ packages });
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
    const { courseIds, packageId, couponCode, fullName, phone, mode, referralCode } = req.body || {};

    // Phase 16: a package checkout resolves to the exact same order/verify/
    // enrollment path as a normal course checkout below -- it only
    // overrides which courses and which price are used, so nothing about
    // existing course-only checkouts changes.
    let selected;
    let chargeAmount;
    let pkg = null;
    if (packageId) {
      pkg = (db.packages || []).find((p) => p.id === packageId && p.status === 'published');
      if (!pkg) return res.status(404).json({ error: 'بسته یافت نشد یا هنوز منتشر نشده است.' });
      selected = db.courses.filter((c) => pkg.courseIds.includes(c.id));
      if (selected.length === 0) {
        return res.status(400).json({ error: 'دوره معتبری در این بسته یافت نشد.' });
      }
      chargeAmount = Number(pkg.priceNum) || 0;
    } else {
      if (!Array.isArray(courseIds) || courseIds.length === 0) {
        return res.status(400).json({ error: 'سبد دوره ها خالی است.' });
      }
      selected = db.courses.filter((c) => courseIds.includes(c.id));
      if (selected.length === 0) {
        return res.status(400).json({ error: 'دوره معتبری انتخاب نشده است.' });
      }
      chargeAmount = selected.reduce((s, c) => s + (Number(c.priceNum) || 0), 0);
    }

    const readinessEntries = selected.map((c) => ({ course: c, readiness: evaluateCourseReadiness(c) }));
    const blockedCourses = readinessEntries.filter((e) => !e.readiness.checkoutAllowed);
    if (blockedCourses.length > 0) {
      return res.status(400).json({
        error: 'برخی دوره‌های انتخاب‌شده هنوز آماده فروش نیستند.',
        blockedCourses: blockedCourses.map((b) => ({
          id: b.course.id,
          title: b.course.title,
          reasons: b.readiness.reasons,
        })),
      });
    }
    const readinessByCourseId = Object.fromEntries(readinessEntries.map((e) => [e.course.id, e.readiness]));
    const hasPresaleItems = readinessEntries.some((e) => e.readiness.isPresale);

    const subtotal = chargeAmount;
    const pct = couponCode ? db.coupons[String(couponCode).trim().toUpperCase()] || 0 : 0;
    const totalAmount = Math.max(0, subtotal - Math.round((subtotal * pct) / 100));
    const orderId = `ORD-${Date.now()}`;

    const user = extractAuthUser(req);
    const gw = await createPaymentRequest({
      orderId,
      amountToman: totalAmount,
      description: pkg ? `خرید بسته «${pkg.title}» در پلاسما آکادمی` : `ثبت نام ${selected.length} دوره در پلاسما آکادمی`,
      mobile: phone,
      // Phase 16: tag the gateway return URL so the dashboard's package
      // branch (not the cart-coupled verifyGatewayCallback flow) handles
      // the callback -- same precedent as the Phase 15 mentor-session tag.
      returnPath: pkg ? `/dashboard?orderId=${orderId}&kind=package` : undefined,
    });

    const orderToken = crypto.randomBytes(24).toString('hex');
    // Phase 17: a real line-item breakdown for the invoice. Purely additive
    // alongside courseIds/packageId above -- nothing that reads those
    // legacy fields changes.
    const items = pkg
      ? [
          {
            type: 'package',
            refId: pkg.id,
            title: pkg.title,
            unitPriceToman: chargeAmount,
            qty: 1,
            isPresale: hasPresaleItems,
          },
        ]
      : selected.map((c) => ({
          type: 'course',
          refId: c.id,
          title: c.title,
          unitPriceToman: Number(c.priceNum) || 0,
          qty: 1,
          isPresale: Boolean(readinessByCourseId[c.id]?.isPresale),
        }));
    const policySnapshot = {
      termsVersion: '1.0.0',
      termsUrl: '/terms',
      acceptedAt: new Date().toISOString(),
      packageVersion: pkg ? pkg.version || '1.0.0' : undefined,
      policies: pkg
        ? pkg.policies || {
            access: 'دسترسی کامل به دوره‌های بسته پس از تکمیل خرید',
            support: 'پشتیبانی آموزشی در پنل پرسش و پاسخ دوره‌ها',
            updates: 'دریافت رایگان بروزرسانی‌های سرفصل دوره',
            refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
          }
        : selected.map((c) => ({
            courseId: c.id,
            title: c.title,
            policies: readinessByCourseId[c.id]?.policies || DEFAULT_COURSE_POLICIES,
          })),
    };
    const order = {
      id: orderId,
      userId: user?.id || null,
      orderToken,
      fullName: String(fullName || '').trim(),
      phone: String(phone || '').trim(),
      mode: mode || 'حضوری',
      courseIds: selected.map((c) => c.id),
      packageId: pkg ? pkg.id : undefined,
      hasPresaleItems,
      policySnapshot,
      // Phase 18: recorded as given -- validated (real instructor/admin,
      // not a self-referral) only when the commission is actually computed
      // in recordSaleEarnings, so an invalid code just earns nothing.
      referralCode: referralCode ? String(referralCode).trim() : undefined,
      items,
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
    appendAuditLog({
      action: 'checkout_order_created',
      actorId: user?.id || null,
      actorRole: user?.role || 'guest',
      targetType: pkg ? 'package' : 'course',
      targetId: pkg ? pkg.id : order.courseIds.join(','),
      metadata: { orderId, totalAmount, hasPresaleItems },
    });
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
      if (order.kind === 'mentor-session') {
        const existing = (db.mentorSessions || []).find((s) => s.id === order.mentorSessionId);
        return res.json({
          verified: true,
          kind: 'mentor-session',
          order: { id: order.id, status: order.status, refId: order.refId },
          session: existing ? { id: existing.id, startsAt: existing.startsAt, mentorName: existing.mentorName } : null,
        });
      }
      return res.json({ verified: true, order: { id: order.id, status: order.status, refId: order.refId } });
    }

    const result = await verifyPaymentRequest({ order, authority });
    if (!result.verified) {
      // A failed/abandoned payment releases the held slot immediately so
      // another student can book it, instead of waiting out the hold window.
      if (order.kind === 'mentor-session') {
        const session = (db.mentorSessions || []).find((s) => s.id === order.mentorSessionId);
        if (session) {
          const profile = getMentorProfile(session.mentorId);
          const slot = profile?.availabilitySlots?.find((s) => s.id === session.slotId);
          if (slot) {
            delete slot.heldBy;
            delete slot.heldAt;
          }
          session.status = 'cancelled';
          saveDb();
        }
      }
      return res.status(400).json({ verified: false, error: result.error });
    }

    order.status = 'paid';
    order.refId = result.refId;
    order.paidAt = new Date().toISOString();
    order.invoiceNumber = nextInvoiceNumber();
    recordSaleEarnings(order);

    if (order.kind === 'mentor-session') {
      const session = (db.mentorSessions || []).find((s) => s.id === order.mentorSessionId);
      if (session) {
        session.status = 'confirmed';
        session.confirmedAt = new Date().toISOString();
        const profile = getMentorProfile(session.mentorId);
        const slot = profile?.availabilitySlots?.find((s) => s.id === session.slotId);
        if (slot) {
          slot.booked = true;
          delete slot.heldBy;
          delete slot.heldAt;
        }
        // Phase 17: mentor sessions now feed the same cross-product
        // entitlement log as course/package purchases.
        grantEntitlement(session.studentId, {
          type: 'mentor-session',
          refId: session.id,
          source: 'direct_purchase',
          sourceRef: order.id,
        });
        notifyUser(session.studentId, {
          type: 'mentor-session',
          title: 'جلسه منتورینگ شما تایید شد',
          body: `جلسه با ${session.mentorName || 'مدرس'} رزرو و پرداخت شد.`,
          link: '/dashboard',
        });
        notifyUser(session.mentorId, {
          type: 'mentor-session',
          title: 'یک جلسه منتورینگ جدید رزرو شد',
          body: 'یک دانشجو جلسه مشاوره فردی با شما رزرو و پرداخت کرد.',
          link: '/instructor-portal',
        });
      }
      saveDb();
      return res.json({
        verified: true,
        kind: 'mentor-session',
        order: { id: order.id, status: order.status, invoiceNumber: order.invoiceNumber },
        refId: result.refId,
        session: session ? { id: session.id, startsAt: session.startsAt, mentorName: session.mentorName } : null,
      });
    }

    db.courses = db.courses.map((c) =>
      (order.courseIds || []).includes(c.id) ? { ...c, salesCount: (c.salesCount || 0) + 1 } : c
    );

    if (order.packageId) {
      db.packages = (db.packages || []).map((p) =>
        p.id === order.packageId ? { ...p, salesCount: (p.salesCount || 0) + 1 } : p
      );
    }

    const targetUserId = order.userId || user?.id;
    if (targetUserId && order.courseIds) {
      grantCourseEntitlements(
        targetUserId,
        order.courseIds,
        order.packageId ? 'package' : 'direct_purchase',
        order.packageId || order.id
      );
      const purchasedCourses = db.courses.filter((c) => order.courseIds.includes(c.id));
      purchasedCourses.forEach((c) => {
        notifyUser(targetUserId, {
          type: 'purchase',
          title: `دسترسی به دوره «${c.title}» فعال شد`,
          body: 'خرید شما تایید شد و هم‌اکنون می‌توانید وارد محیط دوره شوید.',
          link: `/lms/${c.id}`,
        });
        if (c.ownerId && c.ownerId !== targetUserId) {
          notifyUser(c.ownerId, {
            type: 'sale',
            title: `فروش جدید در دوره «${c.title}»`,
            body: 'یک دانشجوی جدید در دوره شما ثبت‌نام کرد.',
            link: '/instructor-portal',
          });
        }
      });
    }
    saveDb();

    res.json({
      verified: true,
      order: {
        id: order.id,
        status: order.status,
        packageId: order.packageId,
        courseIds: order.courseIds,
        invoiceNumber: order.invoiceNumber,
      },
      refId: result.refId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'خطا در تایید پرداخت' });
  }
});

// Phase 17: a user's own orders ARE their invoices -- no separate table.
// Includes a live refundEligible flag and any existing refund-request
// status so the dashboard can render the right action per order.
app.get('/api/me/orders', requireAuth, (req, res) => {
  const myOrders = (db.orders || [])
    .filter((o) => o.userId === req.user.id)
    .map((o) => {
      const refundRequest = (db.refundRequests || []).find((r) => r.orderId === o.id);
      return {
        id: o.id,
        invoiceNumber: o.invoiceNumber || null,
        items: o.items || [],
        totalAmount: o.totalAmount,
        status: o.status,
        createdAt: o.createdAt,
        paidAt: o.paidAt || null,
        refundEligible: o.status === 'paid' && !refundRequest,
        refundRequest: refundRequest ? { id: refundRequest.id, status: refundRequest.status } : null,
      };
    });
  res.json({ orders: myOrders });
});

// Phase 17: Refund domain. No payment gateway here exposes a real refund
// API (Zarinpal/Zibal), so this never claims to return money
// automatically -- it only records the request and, once an admin marks
// it refunded, revokes the access that order granted. The money itself
// moves outside this system (bank transfer), which the admin UI states
// explicitly.
app.post('/api/me/orders/:id/refund-request', requireAuth, (req, res) => {
  const order = (db.orders || []).find((o) => o.id === req.params.id && o.userId === req.user.id);
  if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });
  if (order.status !== 'paid') {
    return res.status(409).json({ error: 'فقط سفارش های پرداخت شده قابل درخواست بازگشت وجه هستند.' });
  }
  if ((db.refundRequests || []).some((r) => r.orderId === order.id)) {
    return res.status(409).json({ error: 'برای این سفارش قبلا درخواست بازگشت وجه ثبت شده است.' });
  }
  const reason = String(req.body?.reason || '').trim();
  if (!reason) return res.status(400).json({ error: 'دلیل درخواست بازگشت وجه الزامی است.' });
  const request = {
    id: `rr-${Date.now()}`,
    orderId: order.id,
    userId: req.user.id,
    amountToman: order.totalAmount,
    reason,
    status: 'در انتظار بررسی',
    requestedAt: new Date().toISOString(),
  };
  db.refundRequests.unshift(request);
  saveDb();
  res.status(201).json({ refundRequest: request });
});

app.get('/api/admin/refund-requests', requireRole('admin'), (_req, res) => {
  const requests = (db.refundRequests || []).map((r) => {
    const order = (db.orders || []).find((o) => o.id === r.orderId);
    return { ...r, order: order ? { id: order.id, invoiceNumber: order.invoiceNumber, items: order.items || [] } : null };
  });
  res.json({ refundRequests: requests });
});

app.patch('/api/admin/refund-requests/:id', requireRole('admin'), (req, res) => {
  const request = (db.refundRequests || []).find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'درخواست یافت نشد.' });
  const { status, adminNote } = req.body || {};
  const validStatuses = ['تایید شده', 'رد شده', 'بازگشت داده شده'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
  }

  if (status === 'بازگشت داده شده' && request.status !== 'بازگشت داده شده') {
    const order = (db.orders || []).find((o) => o.id === request.orderId);
    if (order) {
      // Revoke exactly what this order granted -- courses/package access,
      // or the mentor session itself -- and mark the order refunded.
      if (order.courseIds?.length) {
        db.enrollments[order.userId] = (db.enrollments[order.userId] || []).filter(
          (id) => !order.courseIds.includes(id)
        );
        revokeEntitlements(order.userId, (e) => e.sourceRef === (order.packageId || order.id), req.user.id);
      }
      if (order.kind === 'mentor-session' && order.mentorSessionId) {
        const session = (db.mentorSessions || []).find((s) => s.id === order.mentorSessionId);
        if (session) session.status = 'cancelled';
        revokeEntitlements(order.userId, (e) => e.refId === order.mentorSessionId, req.user.id);
      }
      order.status = 'refunded';

      // Phase 18: a refunded sale earns no commission. Already-settled
      // earnings are flagged, not silently zeroed -- that money may already
      // have moved outside this system, and reconciling it is the admin's
      // call, not an automatic reversal.
      (db.instructorEarnings || [])
        .filter((e) => e.orderId === order.id && !e.voided)
        .forEach((e) => {
          e.voided = true;
          e.voidedReason = e.settled ? 'سفارش پس از تسویه بازگشت داده شد' : 'سفارش بازگشت داده شد';
        });
    }
  }

  request.status = status;
  request.adminNote = String(adminNote || '').trim();
  request.decidedAt = new Date().toISOString();
  request.decidedBy = req.user.id;
  if (request.userId) {
    notifyUser(request.userId, {
      type: 'refund',
      title: `نتیجه درخواست بازگشت وجه: ${status}`,
      body: request.adminNote || '',
      link: '/dashboard',
    });
  }
  saveDb();
  res.json({ refundRequest: request });
});

// ==================== INSTRUCTOR REVENUE NETWORK (Phase 18) ====================
// An instructor's own real, append-only earnings ledger -- sales +
// referral commissions, with live pending/settled totals.
app.get('/api/instructor/earnings', requireRole('instructor', 'admin'), (req, res) => {
  const mine = (db.instructorEarnings || []).filter((e) => e.instructorId === req.user.id);
  const active = mine.filter((e) => !e.voided);
  const pendingTotal = active.filter((e) => !e.settled).reduce((s, e) => s + e.instructorAmountToman, 0);
  const settledTotal = active.filter((e) => e.settled).reduce((s, e) => s + e.instructorAmountToman, 0);
  res.json({ earnings: mine, pendingTotal, settledTotal, sharePercent: db.siteSettings?.defaultInstructorSharePercent });
});

// Admin view: every instructor who has at least one earning entry, with
// live pending/settled totals -- no fake "all instructors" roster, only
// real sellers who have actually earned something.
app.get('/api/admin/instructor-settlements', requireRole('admin'), (_req, res) => {
  const byInstructor = new Map();
  for (const e of db.instructorEarnings || []) {
    if (e.voided) continue;
    if (!byInstructor.has(e.instructorId)) {
      const user = db.users.find((u) => u.id === e.instructorId);
      byInstructor.set(e.instructorId, {
        instructorId: e.instructorId,
        instructorName: user?.name || 'نامشخص',
        pendingTotal: 0,
        settledTotal: 0,
        pendingCount: 0,
      });
    }
    const row = byInstructor.get(e.instructorId);
    if (e.settled) {
      row.settledTotal += e.instructorAmountToman;
    } else {
      row.pendingTotal += e.instructorAmountToman;
      row.pendingCount += 1;
    }
  }
  res.json({ settlements: Array.from(byInstructor.values()) });
});

app.get('/api/admin/instructor-settlements/:instructorId/earnings', requireRole('admin'), (req, res) => {
  const earnings = (db.instructorEarnings || []).filter((e) => e.instructorId === req.params.instructorId);
  res.json({ earnings });
});

// Marks every currently-pending (unsettled, un-voided) earning for this
// instructor as settled. No payment gateway here can push money to an
// instructor automatically -- this only records that an admin paid them
// manually (bank transfer) outside this system, the same honesty as the
// Phase 17 refund flow.
app.patch('/api/admin/instructor-settlements/:instructorId/settle', requireRole('admin'), (req, res) => {
  const settledAt = new Date().toISOString();
  let count = 0;
  (db.instructorEarnings || [])
    .filter((e) => e.instructorId === req.params.instructorId && !e.settled && !e.voided)
    .forEach((e) => {
      e.settled = true;
      e.settledAt = settledAt;
      e.settledBy = req.user.id;
      count += 1;
    });
  saveDb();
  res.json({ ok: true, settledCount: count });
});

// Public Instructor Storefront -- real published courses/packages owned by
// this real instructor, plus their mentor profile if they opted into the
// marketplace. Empty sections rather than fake placeholder content when an
// instructor has nothing published yet.
app.get('/api/instructors/:id/storefront', (req, res) => {
  const instructor = db.users.find((u) => u.id === req.params.id && (u.role === 'instructor' || u.role === 'admin'));
  if (!instructor) return res.status(404).json({ error: 'مدرس یافت نشد.' });
  const courses = db.courses
    .filter((c) => c.ownerId === instructor.id && c.status === 'published')
    .map((c) => ({ id: c.id, title: c.title, price: c.price, priceNum: c.priceNum, bannerImg: c.bannerImg }));
  const packages = (db.packages || [])
    .filter((p) => p.ownerId === instructor.id && p.status === 'published')
    .map(publicPackageView);
  const mentorProfile = getMentorProfile(instructor.id);
  res.json({
    instructor: { id: instructor.id, name: instructor.name },
    courses,
    packages,
    mentorCard: mentorProfile?.active ? publicMentorCard(mentorProfile) : null,
  });
});

// ==================== MENTOR MARKETPLACE (Phase 15) ====================
// Mentors are never a new role: a profile can only belong to a real,
// already-approved instructor account (role === 'instructor' or 'admin').
// The marketplace starts empty -- a profile exists only once a real
// instructor opts in, and a slot is "available" only if a real instructor
// added it. Booking reuses the exact payment-gateway adapter used for
// course checkout (see /api/payments/checkout above).
const MENTOR_SLOT_HOLD_MS = 30 * 60 * 1000; // 30 min reservation hold while paying

function getMentorProfile(instructorId) {
  return (db.mentorProfiles || []).find((m) => m.instructorId === instructorId) || null;
}

// A slot counts as held (unavailable) only while its payment window is
// still open; an abandoned checkout releases the slot on its own the next
// time anyone looks, with no background job required.
function isSlotHeld(slot) {
  return Boolean(slot.heldBy) && Date.now() - new Date(slot.heldAt).getTime() < MENTOR_SLOT_HOLD_MS;
}

function publicMentorCard(profile) {
  const completedCount = (db.mentorSessions || []).filter(
    (s) => s.mentorId === profile.instructorId && s.status === 'completed'
  ).length;
  const availableSlots = (profile.availabilitySlots || []).filter(
    (s) => !s.booked && !isSlotHeld(s) && new Date(s.startsAt).getTime() > Date.now()
  );
  return {
    instructorId: profile.instructorId,
    instructorName: profile.instructorName,
    bio: profile.bio,
    expertiseTags: profile.expertiseTags || [],
    sessionPriceToman: profile.sessionPriceToman,
    sessionDurationMin: profile.sessionDurationMin,
    completedSessionsCount: completedCount,
    availableSlotCount: availableSlots.length,
  };
}

app.get('/api/mentors', (_req, res) => {
  const mentors = (db.mentorProfiles || [])
    .filter((m) => m.active)
    .map(publicMentorCard)
    .filter((m) => m.availableSlotCount > 0);
  res.json({ mentors });
});

app.get('/api/mentors/:instructorId', (req, res) => {
  const profile = getMentorProfile(req.params.instructorId);
  if (!profile || !profile.active) {
    return res.status(404).json({ error: 'پروفایل منتور یافت نشد.' });
  }
  const availableSlots = (profile.availabilitySlots || [])
    .filter((s) => !s.booked && !isSlotHeld(s) && new Date(s.startsAt).getTime() > Date.now())
    .map((s) => ({ id: s.id, startsAt: s.startsAt }))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  res.json({ mentor: publicMentorCard(profile), availableSlots });
});

app.get('/api/instructor/mentor-profile', requireRole('instructor', 'admin'), (req, res) => {
  const profile = getMentorProfile(req.user.id);
  res.json({ profile });
});

app.put('/api/instructor/mentor-profile', requireRole('instructor', 'admin'), (req, res) => {
  const { bio, expertiseTags, sessionPriceToman, sessionDurationMin, active } = req.body || {};
  const price = Math.max(0, Math.round(Number(sessionPriceToman) || 0));
  const duration = Math.max(15, Math.round(Number(sessionDurationMin) || 45));
  if (!String(bio || '').trim()) {
    return res.status(400).json({ error: 'معرفی کوتاه برای پروفایل منتور الزامی است.' });
  }
  const tags = Array.isArray(expertiseTags)
    ? expertiseTags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
    : [];

  let profile = getMentorProfile(req.user.id);
  if (!profile) {
    profile = {
      id: `mentor-${req.user.id}`,
      instructorId: req.user.id,
      instructorName: req.user.name,
      bio: '',
      expertiseTags: [],
      sessionPriceToman: 0,
      sessionDurationMin: 45,
      active: false,
      availabilitySlots: [],
      createdAt: new Date().toISOString(),
    };
    db.mentorProfiles.push(profile);
  }
  profile.instructorName = req.user.name;
  profile.bio = String(bio).trim();
  profile.expertiseTags = tags;
  profile.sessionPriceToman = price;
  profile.sessionDurationMin = duration;
  profile.active = Boolean(active);
  profile.updatedAt = new Date().toISOString();
  saveDb();
  res.json({ profile });
});

app.post('/api/instructor/mentor-profile/slots', requireRole('instructor', 'admin'), (req, res) => {
  const profile = getMentorProfile(req.user.id);
  if (!profile) {
    return res.status(404).json({ error: 'ابتدا پروفایل منتور خود را تکمیل کنید.' });
  }
  const startsAt = new Date(req.body?.startsAt || '');
  if (Number.isNaN(startsAt.getTime()) || startsAt.getTime() <= Date.now()) {
    return res.status(400).json({ error: 'زمان معتبر و در آینده برای بازه زمانی وارد کنید.' });
  }
  const slot = { id: `slot-${Date.now()}`, startsAt: startsAt.toISOString(), booked: false };
  profile.availabilitySlots = [...(profile.availabilitySlots || []), slot];
  saveDb();
  res.status(201).json({ slot, profile });
});

app.delete('/api/instructor/mentor-profile/slots/:slotId', requireRole('instructor', 'admin'), (req, res) => {
  const profile = getMentorProfile(req.user.id);
  if (!profile) return res.status(404).json({ error: 'پروفایل منتور یافت نشد.' });
  const slot = (profile.availabilitySlots || []).find((s) => s.id === req.params.slotId);
  if (!slot) return res.status(404).json({ error: 'بازه زمانی یافت نشد.' });
  if (slot.booked) return res.status(409).json({ error: 'این بازه رزرو شده و قابل حذف نیست.' });
  profile.availabilitySlots = profile.availabilitySlots.filter((s) => s.id !== req.params.slotId);
  saveDb();
  res.json({ profile });
});

app.get('/api/instructor/mentor-sessions', requireRole('instructor', 'admin'), (req, res) => {
  const sessions = (db.mentorSessions || [])
    .filter((s) => s.mentorId === req.user.id)
    .map((s) => ({
      id: s.id,
      studentName: s.status === 'pending_payment' ? null : s.studentName,
      studentPhone: s.status === 'pending_payment' ? null : s.studentPhone,
      startsAt: s.startsAt,
      durationMin: s.durationMin,
      status: s.status,
      createdAt: s.createdAt,
    }));
  res.json({ sessions });
});

app.patch('/api/instructor/mentor-sessions/:id/complete', requireRole('instructor', 'admin'), (req, res) => {
  const session = (db.mentorSessions || []).find((s) => s.id === req.params.id && s.mentorId === req.user.id);
  if (!session) return res.status(404).json({ error: 'جلسه یافت نشد.' });
  if (session.status !== 'confirmed') {
    return res.status(409).json({ error: 'فقط جلسات تایید شده (پرداخت شده) قابل علامت گذاری به عنوان برگزار شده هستند.' });
  }
  session.status = 'completed';
  session.completedAt = new Date().toISOString();
  saveDb();
  res.json({ session });
});

app.get('/api/me/mentor-sessions', requireAuth, (req, res) => {
  const sessions = (db.mentorSessions || [])
    .filter((s) => s.studentId === req.user.id)
    .map((s) => ({
      id: s.id,
      mentorName: s.mentorName,
      startsAt: s.startsAt,
      durationMin: s.durationMin,
      status: s.status,
      createdAt: s.createdAt,
    }));
  res.json({ sessions });
});

app.post('/api/mentors/:instructorId/book', requireAuth, async (req, res) => {
  try {
    const profile = getMentorProfile(req.params.instructorId);
    if (!profile || !profile.active) {
      return res.status(404).json({ error: 'پروفایل منتور یافت نشد یا غیرفعال است.' });
    }
    const slot = (profile.availabilitySlots || []).find((s) => s.id === req.body?.slotId);
    if (!slot) return res.status(404).json({ error: 'بازه زمانی یافت نشد.' });
    if (new Date(slot.startsAt).getTime() <= Date.now()) {
      return res.status(409).json({ error: 'این بازه زمانی گذشته است.' });
    }
    if (slot.booked || isSlotHeld(slot)) {
      return res.status(409).json({ error: 'این بازه زمانی همین الان توسط فرد دیگری رزرو شده است.' });
    }

    const sessionId = `msess-${Date.now()}`;
    const orderId = `ORD-${Date.now()}`;
    const gw = await createPaymentRequest({
      orderId,
      amountToman: profile.sessionPriceToman,
      description: `رزرو جلسه منتورینگ با ${profile.instructorName}`,
      mobile: req.user.phone,
      returnPath: `/dashboard?orderId=${orderId}&kind=mentor-session`,
    });

    // Hold the slot for the payment window so two students can't pay for
    // the same real-world time at once; released automatically if the
    // payment never completes (see isSlotHeld above).
    slot.heldBy = req.user.id;
    slot.heldAt = new Date().toISOString();

    const session = {
      id: sessionId,
      mentorId: profile.instructorId,
      mentorName: profile.instructorName,
      studentId: req.user.id,
      studentName: req.user.name,
      studentPhone: req.user.phone || '',
      slotId: slot.id,
      startsAt: slot.startsAt,
      durationMin: profile.sessionDurationMin,
      priceToman: profile.sessionPriceToman,
      orderId,
      status: 'pending_payment',
      createdAt: new Date().toISOString(),
    };
    db.mentorSessions.unshift(session);

    const order = {
      id: orderId,
      userId: req.user.id,
      orderToken: crypto.randomBytes(24).toString('hex'),
      fullName: req.user.name,
      phone: req.user.phone || '',
      kind: 'mentor-session',
      mentorSessionId: sessionId,
      referralCode: req.body?.referralCode ? String(req.body.referralCode).trim() : undefined,
      items: [
        {
          type: 'mentor-session',
          refId: sessionId,
          title: `جلسه منتورینگ با ${profile.instructorName}`,
          unitPriceToman: profile.sessionPriceToman,
          qty: 1,
        },
      ],
      totalAmount: profile.sessionPriceToman,
      provider: gw.provider,
      authority: gw.authority,
      isSandbox: gw.isSandbox,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    saveDb();

    res.status(201).json({
      session: { id: session.id, startsAt: session.startsAt },
      order: { id: order.id, authority: order.authority },
      paymentUrl: gw.paymentUrl,
      isSandbox: gw.isSandbox,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'خطا در ایجاد رزرو جلسه منتورینگ' });
  }
});

// ==================== V2 CAREER, JOBS & EMPLOYERS ====================
app.get('/api/jobs', (_req, res) => {
  res.json({ jobs: (db.jobs || []).filter((j) => j.status === 'active') });
});

// Phase 14: applying now requires a real account (requireAuth), so every
// application carries a real userId -- this is what lets the employer ATS
// show genuine evidence (derived skills, role match) instead of nothing.
app.post('/api/jobs/:id/apply', requireAuth, (req, res) => {
  const job = (db.jobs || []).find((j) => j.id === req.params.id && j.status === 'active');
  if (!job) return res.status(404).json({ error: 'فرصت شغلی فعال یافت نشد.' });
  const { fullName, phone, email, summary, consent } = req.body || {};
  if (!fullName?.trim() || !phone?.trim() || !consent) {
    return res.status(400).json({ error: 'نام، شماره تماس و رضایت ارسال رزومه الزامی است.' });
  }
  const duplicate = (db.jobApplications || []).some(
    (a) => a.jobId === job.id && a.userId === req.user.id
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
    userId: req.user.id,
    fullName: fullName.trim(),
    phone: phone.trim(),
    email: String(email || '').trim(),
    summary: String(summary || '').trim(),
    stage: 'دریافت رزومه',
    status: 'ثبت شده',
    createdAt: new Date().toISOString(),
  };
  db.jobApplications.unshift(appRecord);
  saveDb();
  res.status(201).json({ application: appRecord });
});

// A user's own applications, with their live stage/status/recruiter note --
// replaces the old client-only localStorage tracking, which could never
// reflect a stage change an employer made after the user applied.
app.get('/api/me/applications', requireAuth, (req, res) => {
  const mine = (db.jobApplications || [])
    .filter((a) => a.userId === req.user.id)
    .map((a) => ({
      id: a.id,
      trackingCode: a.trackingCode,
      jobId: a.jobId,
      jobTitle: a.jobTitle,
      stage: a.stage || 'دریافت رزومه',
      status: a.status,
      consentRevoked: Boolean(a.consentRevoked),
      createdAt: a.createdAt,
    }));
  res.json({ applications: mine });
});

app.post('/api/me/applications/:id/revoke-consent', requireAuth, (req, res) => {
  const appRecord = (db.jobApplications || []).find((a) => a.id === req.params.id && a.userId === req.user.id);
  if (!appRecord) return res.status(404).json({ error: 'درخواست شغلی یافت نشد.' });
  appRecord.consentRevoked = true;
  appRecord.consentRevokedAt = new Date().toISOString();
  appRecord.status = 'لغو رضایت توسط کارجو';
  appendAuditLog({
    action: 'application_consent_revoked',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'job_application',
    targetId: appRecord.id,
  });
  saveDb();
  res.json({ ok: true, applicationId: appRecord.id, status: appRecord.status });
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
  const actor = extractAuthUser(req);
  const trackingCode = `EMP-${Date.now().toString().slice(-6)}`;
  const record = {
    id: `emp-${Date.now()}`,
    trackingCode,
    ownerId: actor?.id || null,
    organization: organization.trim(),
    contactName: contactName.trim(),
    phone: phone.trim(),
    jobTitle: jobTitle.trim(),
    headcount: Number(headcount) || 1,
    city: String(city || 'اصفهان').trim(),
    skills: String(skills || '').trim(),
    visibility: visibility || 'انتشار عمومی',
    stage: 'بررسی کارشناس پلاسما',
    assignedUnit: 'واحد تامین نیروی متخصص',
    createdAt: new Date().toISOString(),
  };
  db.talentRequests.unshift(record);
  saveDb();
  res.status(201).json({ request: record });
});

// ==================== V2 LMS & SERVER-GRADED ASSESSMENTS ====================
const LMS_QUIZ_BANK = {
  default: [
    {
      id: 'q1',
      question: 'اصلی ترین معیار ارزیابی موفقیت در دوره های پلاسما آکادمی چیست؟',
      options: ['صرفا حضور فیزیکی در کلاس', 'اجرای عملی، تمرین واقعی و سنجش مهارت', 'حفظ کردن تعاریف تئوری'],
      correctIndex: 1,
    },
    {
      id: 'q2',
      question: 'در کنترل کیفیت و مدیریت پروژه، ثبت مستند انحرافات و اقدام اصلاحی چه نقشی دارد؟',
      options: ['کاهش دوباره کاری و جلوگیری از تکرار خطا', 'افزایش کاغذبازی اداری', 'حذف نیاز به نظارت کارگاهی'],
      correctIndex: 0,
    },
    {
      id: 'q3',
      question: 'مزیت اتصال گواهینامه معتبر به پروفایل شغلی کارجو چیست؟',
      options: ['تضمین قطعی استخدام بدون مصاحبه', 'احراز شفاف مهارت برای کارفرمایان با کد استعلام', 'جایگزینی سابقه کار اجرایی'],
      correctIndex: 1,
    },
  ],
};

// Phase 19: previously these three LMS routes accepted ANY caller --
// including a logged-out "guest" -- and would still mark lessons complete,
// grade the quiz and (on submit-quiz below) issue a real, QR-verifiable
// certificate with no purchase at all. requireAuth + hasLmsAccess close
// that: only an actually-enrolled student (or the course's own instructor,
// or an admin) reaches the handler. db.enrollments is unchanged by this --
// a real paying/enrolled student sees no difference at all.
app.get('/api/lms/courses/:id', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const userKey = req.user.id;
  const completed = db.completedLessons?.[userKey]?.[course.id] || [];
  const quizResult = db.quizResults?.[userKey]?.[course.id] || null;
  const bank = LMS_QUIZ_BANK[course.id] || LMS_QUIZ_BANK.default;
  // Never leak correctIndex to frontend
  const safeQuestions = bank.map(({ id, question, options }) => ({ id, question, options }));

  const lessonWatchProgress = db.lessonWatchProgress?.[userKey]?.[course.id] || {};

  res.json({
    courseId: course.id,
    completedLessons: completed,
    quizResult,
    questions: safeQuestions,
    lessonVideoLessons: Object.keys(course.lessonVideos || {}),
    lessonWatchProgress,
  });
});

app.post('/api/lms/courses/:id/lessons/:lessonKey/watch', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const lessonKey = String(req.params.lessonKey || '').trim();
  if (!lessonKey) return res.status(400).json({ error: 'شناسه درس الزامی است.' });

  const { watchedPercent, currentTime, duration } = req.body || {};
  const computedPct =
    watchedPercent !== undefined
      ? Number(watchedPercent)
      : Number(duration) > 0
      ? (Number(currentTime || 0) / Number(duration)) * 100
      : 0;
  const pct = Math.max(0, Math.min(100, Math.round(Number.isFinite(computedPct) ? computedPct : 0)));

  const userKey = req.user.id;
  if (!db.lessonWatchProgress) db.lessonWatchProgress = {};
  if (!db.lessonWatchProgress[userKey]) db.lessonWatchProgress[userKey] = {};
  if (!db.lessonWatchProgress[userKey][course.id]) db.lessonWatchProgress[userKey][course.id] = {};

  const prev = db.lessonWatchProgress[userKey][course.id][lessonKey]?.watchedPercent || 0;
  const nextPct = Math.max(prev, pct);
  const lastPositionSec =
    currentTime !== undefined && Number.isFinite(Number(currentTime))
      ? Math.max(0, Math.round(Number(currentTime)))
      : db.lessonWatchProgress[userKey][course.id][lessonKey]?.lastPositionSec || 0;
  db.lessonWatchProgress[userKey][course.id][lessonKey] = {
    watchedPercent: nextPct,
    lastPositionSec,
    updatedAt: new Date().toISOString(),
  };
  saveDb();

  res.json({ lessonKey, watchedPercent: nextPct, lastPositionSec });
});

app.post('/api/lms/courses/:id/complete-lesson', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const { lessonKey } = req.body || {};
  if (!lessonKey) return res.status(400).json({ error: 'شناسه درس الزامی است.' });

  const keyStr = String(lessonKey);
  const user = req.user;
  const userKey = user.id;

  // Enforce at least 80% video watch when this lesson has a real uploaded video,
  // and prevent completing an empty lesson in a recorded course when no video exists yet.
  const hasVideo = Boolean(course.lessonVideos && course.lessonVideos[keyStr]);
  const isRecordedCourse =
    course.deliveryType !== 'حضوری' && course.deliveryType !== 'برخط' && course.deliveryType !== 'ترکیبی';
  if (!hasVideo && isRecordedCourse && req.user.role !== 'admin') {
    return res.status(400).json({
      error: 'محتوای ویدئویی این درس هنوز منتشر نشده است و امکان تکمیل آن وجود ندارد.',
    });
  }
  if (hasVideo) {
    const watchedPercent = db.lessonWatchProgress?.[userKey]?.[course.id]?.[keyStr]?.watchedPercent || 0;
    if (watchedPercent < 80) {
      return res.status(400).json({
        error: 'برای تکمیل این درس باید حداقل ۸۰٪ ویدیوی درس را مشاهده کنید.',
        watchedPercent,
        requiredPercent: 80,
      });
    }
  }

  if (!db.completedLessons) db.completedLessons = {};
  if (!db.completedLessons[userKey]) db.completedLessons[userKey] = {};
  const list = new Set(db.completedLessons[userKey][course.id] || []);
  list.add(keyStr);
  db.completedLessons[userKey][course.id] = Array.from(list);

  const totalLessons = Math.max(1, (course.syllabus || []).reduce((s, ch) => s + ch.topics.length, 0));
  const lessonPct = Math.min(80, Math.round((list.size / totalLessons) * 80));
  const quizPassed = db.quizResults?.[userKey]?.[course.id]?.passed ? 20 : 0;
  const totalPct = Math.min(100, lessonPct + quizPassed);

  if (user?.id) {
    if (!db.progress[user.id]) db.progress[user.id] = {};
    db.progress[user.id][course.id] = totalPct;
  }
  saveDb();

  res.json({ completedLessons: Array.from(list), progressPct: totalPct });
});

app.post('/api/lms/courses/:id/submit-quiz', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const { answers, studentName } = req.body || {};
  const bank = LMS_QUIZ_BANK[course.id] || LMS_QUIZ_BANK.default;

  let correctCount = 0;
  bank.forEach((q, idx) => {
    if (Number(answers?.[q.id] ?? answers?.[idx]) === q.correctIndex) correctCount += 1;
  });
  const score = Math.round((correctCount / bank.length) * 100);
  const passed = score >= 66;

  const user = req.user;
  const userKey = user.id;
  if (!db.quizResults) db.quizResults = {};
  if (!db.quizResults[userKey]) db.quizResults[userKey] = {};
  db.quizResults[userKey][course.id] = { score, passed, submittedAt: new Date().toISOString() };

  let issuedCert = null;
  let certificateBlockedReason = null;
  if (passed) {
    const certType = score >= 90 ? 'achievement' : 'completion';
    const existingCert = (db.certificates || []).find(
      (c) => c.userId === user.id && c.courseId === course.id && (c.type || 'completion') === certType
    );
    const completedCount = (db.completedLessons?.[userKey]?.[course.id] || []).length;
    const totalLessons = Math.max(1, (course.syllabus || []).reduce((s, ch) => s + ch.topics.length, 0));

    if (completedCount < totalLessons) {
      certificateBlockedReason = `برای صدور گواهی، ابتدا تمام درس‌های دوره را تکمیل کنید (${completedCount} از ${totalLessons} درس تکمیل شده است).`;
      if (user?.id) {
        if (!db.progress[user.id]) db.progress[user.id] = {};
        const lessonPct = Math.min(80, Math.round((completedCount / totalLessons) * 80));
        db.progress[user.id][course.id] = Math.min(95, lessonPct + 20);
      }
    } else if (existingCert) {
      issuedCert = existingCert;
      if (user?.id) {
        if (!db.progress[user.id]) db.progress[user.id] = {};
        db.progress[user.id][course.id] = 100;
      }
    } else {
      const code = generateUniqueCertificateCode();
      issuedCert = {
        code,
        type: certType,
        userId: user.id,
        studentName: String(studentName || user.name || 'فراگیر پلاسما آکادمی').trim(),
        courseId: course.id,
        courseTitle: course.title,
        hours: course.duration,
        issueDate: new Date().toLocaleDateString('fa-IR'),
        grade: `قبول (${score} از ۱۰۰)`,
        status: 'معتبر',
        verificationUrl: `https://academy.plusmaco.ir/verify?code=${code}`,
        evidence: {
          source: 'lms_quiz',
          score,
          completedLessonsCount: completedCount,
          totalLessons,
          evaluatedAt: new Date().toISOString(),
        },
      };
      db.certificates.unshift(issuedCert);
      appendAuditLog({
        action: 'certificate_issued',
        actorId: user.id,
        actorRole: user.role,
        targetType: 'certificate',
        targetId: code,
        metadata: { courseId: course.id, type: certType, score },
      });
      if (user?.id) {
        if (!db.progress[user.id]) db.progress[user.id] = {};
        db.progress[user.id][course.id] = 100;
      }
    }
  }
  saveDb();

  res.json({ score, passed, certificate: issuedCert, certificateBlockedReason });
});

// ==================== V2 ATS KANBAN & TALENT POOL ====================
// Phase 14: every application now carries a real userId (from requireAuth
// on apply), so real evidence can be shown here instead of nothing. A
// legacy application from before this phase has no userId -- it is shown
// as-is, with no evidence (never fabricated) rather than hidden.
app.get('/api/employers/ats', requireRole('employer', 'admin'), (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const applications = (db.jobApplications || [])
    .filter((a) => !a.consentRevoked)
    .filter((a) => {
      if (isAdmin) return true;
      const job = (db.jobs || []).find((j) => j.id === a.jobId);
      return !job?.ownerId || job.ownerId === req.user.id;
    })
    .map((a) => {
      if (!a.userId) return { ...a, verifiedIdentity: false, derivedSkillCount: 0, evidenceMatch: null };
      const derivedSkills = getDerivedSkills(a.userId);
      return {
        ...a,
        verifiedIdentity: true,
        derivedSkillCount: derivedSkills.length,
        evidenceMatch: getJobEvidenceMatch(a.userId, a.jobId),
      };
    });
  const talentRequests = (db.talentRequests || []).filter((r) => isAdmin || !r.ownerId || r.ownerId === req.user.id);
  res.json({
    applications,
    talentRequests,
  });
});

app.patch('/api/employers/applications/:id/stage', requireRole('employer', 'admin'), (req, res) => {
  const idx = (db.jobApplications || []).findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'درخواست یافت نشد.' });
  const appRecord = db.jobApplications[idx];
  if (appRecord.consentRevoked) {
    return res.status(409).json({ error: 'کارجو رضایت ارسال این درخواست را لغو کرده است.' });
  }
  if (req.user.role !== 'admin') {
    const job = (db.jobs || []).find((j) => j.id === appRecord.jobId);
    if (job?.ownerId && job.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'دسترسی به این پرونده شغلی مجاز نیست.' });
    }
  }
  const { stage, recruiterNote } = req.body || {};
  if (stage) appRecord.stage = stage;
  if (recruiterNote !== undefined) appRecord.recruiterNote = String(recruiterNote);
  saveDb();
  res.json({ application: appRecord });
});

// Real, evidence-based talent pool: a candidate appears only if they
// personally opted in from their profile AND have at least one real,
// evidence-based skill (course completion or passed assessment) --
// never a fabricated/placeholder listing. Identity stays anonymous to
// the employer (a stable but non-reversible code), matching the existing
// "اطلاعات تماس محرمانه تا تایید کارجو" promise in the UI.
function anonymousTalentCode(userId) {
  let hash = 0;
  for (let i = 0; i < userId.length; i += 1) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return `TAL-${(hash % 900) + 100}`;
}

app.get('/api/employers/talent-pool', requireRole('employer', 'admin'), (req, res) => {
  const candidates = db.users
    .filter((u) => u.role === 'student')
    .map((u) => {
      const profile = db.professionalProfiles?.[u.id];
      if (!profile?.talentPoolOptIn) return null;
      const derivedSkills = getDerivedSkills(u.id);
      if (derivedSkills.length === 0) return null;
      const vis = { ...DEFAULT_PROFILE_VISIBILITY, ...(profile.visibility || {}) };
      const hasRealCertificate = (db.certificates || []).some((c) => c.userId === u.id);
      const canShowEmployment = vis.employmentStatus === 'public' || vis.employmentStatus === 'employers';
      const canShowPortfolio = vis.portfolio === 'public' || vis.portfolio === 'employers';
      const canShowResume = vis.resume === 'public' || vis.resume === 'employers';
      return {
        code: anonymousTalentCode(u.id),
        headline: profile.headline || 'کارجوی پلاسما آکادمی',
        city: profile.location || 'نامشخص',
        experience: `${derivedSkills.length} مهارت دارای شواهد واقعی`,
        skills: derivedSkills.map((s) => s.name),
        certified: hasRealCertificate,
        availability: canShowEmployment ? profile.employmentStatus || 'نامشخص' : 'محرمانه',
        portfolioCount: canShowPortfolio ? (profile.portfolioItems || []).length : 0,
        hasResume: canShowResume,
        privacyLevel: {
          employmentStatus: vis.employmentStatus,
          portfolio: vis.portfolio,
          resume: vis.resume,
        },
      };
    })
    .filter(Boolean);

  appendAuditLog({
    action: 'employer_talent_pool_view',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'talent_pool',
    targetId: 'all',
    metadata: { candidateCount: candidates.length },
  });
  saveDb();

  res.json({ candidates });
});

// ==================== Phase 1: Skill Graph & Professional Profile ====================

// Public: the full skill graph (skills, competencies, career roles, course->skill map).
app.get('/api/skill-graph', (_req, res) => {
  res.json({
    skills: db.skills || [],
    competencies: db.competencies || [],
    careerRoles: db.careerRoles || [],
    courseSkills: db.courseSkills || {},
  });
});

// Authenticated: my own full profile (private fields included), auto-provisioned on first call.
app.get('/api/profile/me', requireAuth, (req, res) => {
  const profile = getOrCreateProfile(req.user);
  const derivedSkills = getDerivedSkills(req.user.id);
  const enrolledIds = db.enrollments?.[req.user.id] || [];
  const completedCourses = enrolledIds
    .filter((courseId) => (db.progress?.[req.user.id]?.[courseId] || 0) >= 100)
    .map((courseId) => db.courses.find((c) => c.id === courseId))
    .filter(Boolean)
    .map((c) => ({ id: c.id, title: c.title }));
  const assignedCourses = (db.courseAssignments?.[req.user.id] || []).map((a) => {
    const c = db.courses.find((course) => course.id === a.courseId);
    return { courseId: a.courseId, title: c?.title || a.courseId, assignedAt: a.assignedAt };
  });
  const assessmentResults = Object.entries(db.assessmentResults?.[req.user.id] || {}).map(
    ([assessmentId, result]) => {
      const assessment = (db.assessments || []).find((a) => a.id === assessmentId);
      return { assessmentId, title: assessment?.title || assessmentId, ...result };
    }
  );

  res.json({
    profile: { ...profile, portfolioItems: (profile.portfolioItems || []).map(sanitizePortfolioItem) },
    derivedSkills,
    badges: getEarnedBadges(derivedSkills),
    completedCourses,
    reputation: getReputationForUser(req.user.id),
    assignedCourses,
    assessmentResults,
  });
});

app.put('/api/profile/me', requireAuth, (req, res) => {
  const profile = getOrCreateProfile(req.user);
  const { username, headline, bio, location, employmentStatus, avatarUrl, links, visibility, talentPoolOptIn } =
    req.body || {};

  if (username && slugifyUsername(username) !== profile.username) {
    profile.username = uniqueUsername(username, req.user.id);
  }
  if (headline !== undefined) profile.headline = String(headline).slice(0, 160);
  if (bio !== undefined) profile.bio = String(bio).slice(0, 2000);
  if (location !== undefined) profile.location = String(location).slice(0, 120);
  if (employmentStatus !== undefined) profile.employmentStatus = String(employmentStatus).slice(0, 120);
  if (avatarUrl !== undefined) profile.avatarUrl = String(avatarUrl).slice(0, 500);
  if (links && typeof links === 'object') profile.links = links;
  if (typeof talentPoolOptIn === 'boolean') profile.talentPoolOptIn = talentPoolOptIn;
  if (visibility && typeof visibility === 'object') {
    const allowedLevels = new Set(['public', 'employers', 'private']);
    Object.entries(visibility).forEach(([key, value]) => {
      if (key in DEFAULT_PROFILE_VISIBILITY && allowedLevels.has(value)) {
        profile.visibility[key] = value;
      }
    });
  }
  profile.updatedAt = new Date().toISOString();
  db.professionalProfiles[req.user.id] = profile;
  saveDb();
  res.json({ profile });
});

// ==================== Phase 3: Plusma Lab -- Portfolio Evidence ====================

app.post('/api/profile/me/portfolio', requireAuth, (req, res) => {
  const profile = getOrCreateProfile(req.user);
  const { title, description, link, courseId } = req.body || {};
  if (!title || !String(title).trim()) return res.status(400).json({ error: 'عنوان نمونه کار الزامی است.' });
  if (link && !/^https?:\/\//i.test(String(link))) {
    return res.status(400).json({ error: 'لینک باید با http:// یا https:// شروع شود.' });
  }
  const enrolledIds = db.enrollments?.[req.user.id] || [];
  const safeCourseId = courseId && enrolledIds.includes(courseId) ? courseId : null;

  if (!profile.portfolioItems) profile.portfolioItems = [];
  if (profile.portfolioItems.length >= 20) {
    return res.status(400).json({ error: 'حداکثر ۲۰ نمونه کار قابل ثبت است.' });
  }
  const item = {
    id: `pf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: String(title).slice(0, 160),
    description: String(description || '').slice(0, 1000),
    link: link ? String(link).slice(0, 500) : '',
    courseId: safeCourseId,
    createdAt: new Date().toISOString(),
  };
  profile.portfolioItems.push(item);
  db.professionalProfiles[req.user.id] = profile;
  saveDb();
  res.json({ item: sanitizePortfolioItem(item) });
});

app.delete('/api/profile/me/portfolio/:itemId', requireAuth, (req, res) => {
  const profile = getOrCreateProfile(req.user);
  const before = (profile.portfolioItems || []).length;
  profile.portfolioItems = (profile.portfolioItems || []).filter((it) => it.id !== req.params.itemId);
  if (profile.portfolioItems.length === before) {
    return res.status(404).json({ error: 'نمونه کار یافت نشد.' });
  }
  db.professionalProfiles[req.user.id] = profile;
  saveDb();
  res.json({ ok: true });
});

// Public: view any profile by its username, respecting that user's visibility settings.
app.get('/api/profile/:username', (req, res) => {
  const entry = Object.entries(db.professionalProfiles || {}).find(
    ([, p]) => p.username === req.params.username
  );
  if (!entry) return res.status(404).json({ error: 'پروفایل یافت نشد.' });
  const [userId, profile] = entry;
  const owner = db.users.find((u) => u.id === userId);
  if (!owner) return res.status(404).json({ error: 'پروفایل یافت نشد.' });

  const viewer = extractAuthUser(req);
  const isOwner = viewer?.id === userId;
  const publicView = buildPublicProfile(owner, profile, viewer?.role);
  res.json({
    profile: isOwner
      ? { ...publicView, visibility: profile.visibility, username: profile.username, talentPoolOptIn: !!profile.talentPoolOptIn }
      : publicView,
    isOwner,
  });
});

// ==================== Phase 20: Plusma Lab (Scenario Exercises) ====================
// Real scenario-based practice with real human feedback -- not a code
// sandbox (most courses here are non-programming: QC inspection, tax,
// Excel) and not another auto-graded quiz (that already exists via the LMS
// timed assessment). A student answers a real scenario and may attach a
// real file; the course's own instructor reviews it and gives written
// feedback plus a skill level, which is the only thing that ever feeds the
// Skill Graph (see the 'lab' evidence source in getDerivedSkills above).

function sanitizeLabSubmission(sub, { includeFeedback = true } = {}) {
  return {
    id: sub.id,
    exerciseId: sub.exerciseId,
    userId: sub.userId,
    textAnswer: sub.textAnswer,
    hasFile: Boolean(sub.fileId),
    fileOriginalName: sub.fileOriginalName || '',
    status: sub.status,
    instructorFeedback: includeFeedback ? sub.instructorFeedback || '' : undefined,
    skillLevel: includeFeedback ? sub.skillLevel ?? null : undefined,
    submittedAt: sub.submittedAt,
    reviewedAt: sub.reviewedAt || null,
  };
}

// Student view: a course's lab exercises plus this student's own latest
// submission (if any) for each -- requires the same real access check as
// the rest of the LMS.
app.get('/api/lms/courses/:id/lab-exercises', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!hasLmsAccess(req.user, course)) {
    return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
  }
  const exercises = (db.labExercises || []).filter((e) => e.courseId === course.id);
  const mySubs = (db.labSubmissions || []).filter((s) => s.userId === req.user.id);
  const result = exercises.map((e) => {
    const subsForExercise = mySubs.filter((s) => s.exerciseId === e.id).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    return {
      id: e.id,
      title: e.title,
      scenario: e.scenario,
      skillIds: e.skillIds || [],
      latestSubmission: subsForExercise[0] ? sanitizeLabSubmission(subsForExercise[0]) : null,
    };
  });
  res.json({ exercises: result });
});

// Student submits a scenario answer (+ optional file). Resubmission is
// always allowed -- each is a new, separate record (append-only, same as
// the rest of this codebase); getDerivedSkills only ever reads reviewed
// submissions, so an unreviewed resubmission never double-counts evidence.
app.post(
  '/api/lms/courses/:id/lab-exercises/:exerciseId/submit',
  requireAuth,
  labSubmissionUpload.single('file'),
  (req, res) => {
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
    if (!hasLmsAccess(req.user, course)) {
      return res.status(403).json({ error: 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.' });
    }
    const exercise = (db.labExercises || []).find((e) => e.id === req.params.exerciseId && e.courseId === course.id);
    if (!exercise) return res.status(404).json({ error: 'تمرین یافت نشد.' });
    const textAnswer = String(req.body?.textAnswer || '').trim();
    if (!textAnswer) return res.status(400).json({ error: 'پاسخ متنی الزامی است.' });

    const submission = {
      id: `lab-sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      exerciseId: exercise.id,
      courseId: course.id,
      userId: req.user.id,
      textAnswer: textAnswer.slice(0, 5000),
      fileId: req.file?.filename || null,
      fileOriginalName: req.file?.originalname || '',
      status: 'pending',
      instructorFeedback: null,
      skillLevel: null,
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
    };
    if (!db.labSubmissions) db.labSubmissions = [];
    db.labSubmissions.push(submission);
    saveDb();
    res.status(201).json({ submission: sanitizeLabSubmission(submission) });
  }
);

// Instructor/admin: create a scenario exercise for a course they own.
// skillIds are validated against the course's own real skillIds (never an
// arbitrary skill the course doesn't actually teach) and against real
// db.skills entries, so a lab exercise can never fabricate a new skill.
app.post('/api/instructor/courses/:courseId/lab-exercises', requireRole('instructor', 'admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مالک این دوره نیستید.' });
  }
  const { title, scenario, skillIds } = req.body || {};
  if (!String(title || '').trim() || !String(scenario || '').trim()) {
    return res.status(400).json({ error: 'عنوان و متن سناریو الزامی است.' });
  }
  const courseSkillIds = new Set(db.courseSkills?.[course.id] || []);
  const realSkillIds = new Set((db.skills || []).map((s) => s.id));
  const chosenSkillIds = Array.isArray(skillIds)
    ? skillIds.filter((sid) => courseSkillIds.has(sid) && realSkillIds.has(sid))
    : [];

  const exercise = {
    id: `lab-ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    courseId: course.id,
    title: String(title).trim().slice(0, 200),
    scenario: String(scenario).trim().slice(0, 3000),
    skillIds: chosenSkillIds,
    createdBy: req.user.id,
    createdAt: new Date().toISOString(),
  };
  if (!db.labExercises) db.labExercises = [];
  db.labExercises.push(exercise);
  saveDb();
  res.status(201).json({ exercise });
});

app.get('/api/instructor/courses/:courseId/lab-exercises', requireRole('instructor', 'admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مالک این دوره نیستید.' });
  }
  const exercises = (db.labExercises || []).filter((e) => e.courseId === course.id);
  const submissions = (db.labSubmissions || []).filter((s) => s.courseId === course.id);
  res.json({
    exercises: exercises.map((e) => ({
      ...e,
      submissions: submissions
        .filter((s) => s.exerciseId === e.id)
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
        .map((s) => sanitizeLabSubmission(s)),
    })),
  });
});

app.delete('/api/instructor/courses/:courseId/lab-exercises/:exerciseId', requireRole('instructor', 'admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مالک این دوره نیستید.' });
  }
  const hasSubmissions = (db.labSubmissions || []).some((s) => s.exerciseId === req.params.exerciseId);
  if (hasSubmissions) {
    return res.status(400).json({ error: 'این تمرین پاسخ ثبت‌شده دارد و برای حفظ شواهد مهارتی قابل حذف نیست.' });
  }
  const before = db.labExercises.length;
  db.labExercises = db.labExercises.filter((e) => e.id !== req.params.exerciseId);
  if (db.labExercises.length === before) return res.status(404).json({ error: 'تمرین یافت نشد.' });
  saveDb();
  res.json({ ok: true });
});

// Instructor/admin review -- the only place skillLevel (1-10) is ever set,
// always by a human, never computed. This is what turns a submission into
// real Skill Graph evidence on the student's next getDerivedSkills read.
app.patch('/api/instructor/lab-submissions/:submissionId/review', requireRole('instructor', 'admin'), (req, res) => {
  const submission = (db.labSubmissions || []).find((s) => s.id === req.params.submissionId);
  if (!submission) return res.status(404).json({ error: 'پاسخ یافت نشد.' });
  const course = db.courses.find((c) => c.id === submission.courseId);
  if (!course || !courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مجوز بررسی این پاسخ را ندارید.' });
  }
  const { feedback, skillLevel } = req.body || {};
  const level = Number(skillLevel);
  if (!String(feedback || '').trim()) return res.status(400).json({ error: 'بازخورد متنی الزامی است.' });
  if (!Number.isFinite(level) || level < 1 || level > 10) {
    return res.status(400).json({ error: 'سطح مهارت باید عددی بین ۱ تا ۱۰ باشد.' });
  }
  submission.status = 'reviewed';
  submission.instructorFeedback = String(feedback).trim().slice(0, 2000);
  submission.skillLevel = Math.round(level * 10) / 10;
  submission.reviewedAt = new Date().toISOString();
  submission.reviewedBy = req.user.id;
  notifyUser(submission.userId, {
    type: 'lab-feedback',
    title: `بازخورد مدرس برای تمرین «${course.title}» ثبت شد`,
    body: `سطح مهارت ثبت‌شده: ${submission.skillLevel} از ۱۰`,
    link: `/lms/${course.id}`,
  });
  saveDb();
  res.json({ submission: sanitizeLabSubmission(submission) });
});

// File download -- only the submitter themself, the course's own
// instructor, or an admin. Not a static /uploads path and not a signed
// query token (a plain authenticated fetch-as-blob works fine here, unlike
// the lesson-video <video> tag case, since this is a one-shot download).
app.get('/api/lab-submissions/:id/file', requireAuth, (req, res) => {
  const submission = (db.labSubmissions || []).find((s) => s.id === req.params.id);
  if (!submission || !submission.fileId) return res.status(404).json({ error: 'فایلی یافت نشد.' });
  const course = db.courses.find((c) => c.id === submission.courseId);
  const allowed =
    req.user.role === 'admin' || req.user.id === submission.userId || (course && courseOwnedBy(course, req.user));
  if (!allowed) return res.status(403).json({ error: 'شما مجوز دسترسی به این فایل را ندارید.' });

  const filePath = path.join(LAB_SUBMISSIONS_DIR, submission.fileId);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'فایل روی سرور یافت نشد.' });
  res.setHeader('Cache-Control', 'no-store, private');
  res.download(filePath, submission.fileOriginalName || submission.fileId);
});

// ==================== Phase 24: Knowledge Hub / Resource Library ====================
// A resource is either standalone (courseId null -- any logged-in user can
// see/download it, e.g. a general career guide) or tied to a specific
// course (courseId set -- visible only with real LMS access to that
// course, via the same hasLmsAccess() used for lesson content). No fake
// placeholder resources are ever seeded; the library starts empty and
// fills only from real uploads.
function resourceVisibleTo(resource, user) {
  if (!resource.courseId) return true;
  const course = db.courses.find((c) => c.id === resource.courseId);
  return Boolean(course) && hasLmsAccess(user, course);
}

app.get('/api/resources', requireAuth, (req, res) => {
  const items = (db.resources || [])
    .filter((r) => resourceVisibleTo(r, req.user))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      courseId: r.courseId,
      courseTitle: r.courseId ? db.courses.find((c) => c.id === r.courseId)?.title || '' : '',
      fileOriginalName: r.fileOriginalName,
      sizeBytes: r.sizeBytes,
      createdByName: r.createdByName,
      createdAt: r.createdAt,
    }));
  res.json({ resources: items });
});

app.get('/api/resources/:id/download', requireAuth, (req, res) => {
  const resource = (db.resources || []).find((r) => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: 'منبعی با این مشخصات یافت نشد.' });
  if (!resourceVisibleTo(resource, req.user)) {
    return res.status(403).json({ error: 'شما مجوز دسترسی به این فایل را ندارید.' });
  }
  const filePath = path.join(RESOURCES_DIR, resource.fileStoredName);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'فایل روی سرور یافت نشد.' });
  res.setHeader('Cache-Control', 'no-store, private');
  res.download(filePath, resource.fileOriginalName || resource.fileStoredName);
});

// Management list for the instructor portal / admin panel -- an
// instructor sees only standalone resources they uploaded plus resources
// on courses they own; an admin sees every resource.
app.get('/api/instructor/resources', requireRole('instructor', 'admin'), (req, res) => {
  const mine = (db.resources || []).filter((r) => {
    if (req.user.role === 'admin') return true;
    if (r.createdBy === req.user.id) return true;
    const course = r.courseId ? db.courses.find((c) => c.id === r.courseId) : null;
    return Boolean(course) && courseOwnedBy(course, req.user);
  });
  res.json({
    resources: mine
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        courseId: r.courseId,
        courseTitle: r.courseId ? db.courses.find((c) => c.id === r.courseId)?.title || '' : '',
        fileOriginalName: r.fileOriginalName,
        sizeBytes: r.sizeBytes,
        createdAt: r.createdAt,
      })),
  });
});

app.post('/api/instructor/resources', requireRole('instructor', 'admin'), resourceUpload.single('file'), (req, res) => {
  const { title, description, category, courseId } = req.body || {};
  if (!req.file) return res.status(400).json({ error: 'فایل الزامی است.' });
  if (!String(title || '').trim()) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'عنوان منبع الزامی است.' });
  }
  // Instructors may only attach a resource to a course they own; only an
  // admin may publish a standalone (courseId-less) general resource.
  let safeCourseId = null;
  if (courseId) {
    const course = db.courses.find((c) => c.id === courseId);
    if (!course || !courseOwnedBy(course, req.user)) {
      fs.unlink(req.file.path, () => {});
      return res.status(403).json({ error: 'شما مجوز افزودن منبع به این دوره را ندارید.' });
    }
    safeCourseId = course.id;
  } else if (req.user.role !== 'admin') {
    fs.unlink(req.file.path, () => {});
    return res.status(403).json({ error: 'فقط مدیر سایت می‌تواند منبع عمومی (بدون دوره) منتشر کند.' });
  }

  const resource = {
    id: `res-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    title: title.trim(),
    description: String(description || '').trim(),
    category: String(category || '').trim() || 'عمومی',
    courseId: safeCourseId,
    fileOriginalName: req.file.originalname,
    fileStoredName: path.basename(req.file.path),
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    createdBy: req.user.id,
    createdByName: req.user.name,
    createdAt: new Date().toISOString(),
  };
  db.resources = db.resources || [];
  db.resources.push(resource);
  saveDb();
  res.status(201).json({ resource });
});

app.delete('/api/instructor/resources/:id', requireRole('instructor', 'admin'), (req, res) => {
  const resource = (db.resources || []).find((r) => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: 'منبعی با این مشخصات یافت نشد.' });
  const course = resource.courseId ? db.courses.find((c) => c.id === resource.courseId) : null;
  const allowed =
    req.user.role === 'admin' || resource.createdBy === req.user.id || (course && courseOwnedBy(course, req.user));
  if (!allowed) return res.status(403).json({ error: 'شما مجوز حذف این منبع را ندارید.' });

  db.resources = (db.resources || []).filter((r) => r.id !== req.params.id);
  saveDb();
  const filePath = path.join(RESOURCES_DIR, resource.fileStoredName);
  fs.unlink(filePath, () => {});
  res.json({ ok: true });
});

// ==================== Phase 21: Notifications Engine ====================
// Real, in-site notifications only -- every entry here was written by
// notifyUser() at the moment of a real event (see the call sites next to
// purchase confirmation, mentor-session confirmation, refund decisions and
// Phase 20 lab review above). Nothing here is scheduled or synthetic.
app.get('/api/notifications', requireAuth, (req, res) => {
  const mine = (db.notifications || [])
    .filter((n) => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 50);
  const unreadCount = (db.notifications || []).filter((n) => n.userId === req.user.id && !n.read).length;
  res.json({ notifications: mine, unreadCount });
});

app.patch('/api/notifications/:id/read', requireAuth, (req, res) => {
  const notif = (db.notifications || []).find((n) => n.id === req.params.id && n.userId === req.user.id);
  if (!notif) return res.status(404).json({ error: 'اعلان یافت نشد.' });
  notif.read = true;
  saveDb();
  res.json({ ok: true });
});

app.patch('/api/notifications/read-all', requireAuth, (req, res) => {
  (db.notifications || []).forEach((n) => {
    if (n.userId === req.user.id) n.read = true;
  });
  saveDb();
  res.json({ ok: true });
});

// ==================== Phase 2: Career Explorer & Skill Gap Analysis ====================

function getRoleRequiredSkills(role) {
  const levels = role.requiredLevels || {};
  const competencySkillIds = new Set();
  (role.competencyIds || []).forEach((cid) => {
    const comp = (db.competencies || []).find((c) => c.id === cid);
    (comp?.skillIds || []).forEach((sid) => competencySkillIds.add(sid));
  });
  // A skill counts as required for this role if it's explicitly leveled, or
  // belongs to one of the role's competencies (default level 6 if unleveled).
  const skillIds = new Set([...competencySkillIds, ...Object.keys(levels)]);
  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  return Array.from(skillIds)
    .filter((sid) => skillsById[sid])
    .map((sid) => ({ skillId: sid, name: skillsById[sid].name, required: levels[sid] ?? 6 }));
}

// Public: every career role with a match score (null if not logged in / no evidence yet).
function computeRoleMatchPct(role, derived) {
  const required = getRoleRequiredSkills(role);
  if (!derived || required.length === 0) return { matchPct: null, required };
  const met = required.filter((r) => (derived[r.skillId] || 0) >= r.required).length;
  return { matchPct: Math.round((met / required.length) * 100), required };
}

app.get('/api/career/explore', (req, res) => {
  const user = extractAuthUser(req);
  const derived = user ? Object.fromEntries(getDerivedSkills(user.id).map((s) => [s.skillId, s.level])) : null;

  const roles = (db.careerRoles || []).map((role) => {
    const { matchPct, required } = computeRoleMatchPct(role, derived);
    return {
      id: role.id,
      slug: role.slug,
      title: role.title,
      dept: role.dept,
      summary: role.summary,
      requiredSkillCount: required.length,
      matchPct,
    };
  });

  roles.sort((a, b) => (b.matchPct ?? -1) - (a.matchPct ?? -1));
  res.json({ roles });
});

// Authenticated: full skill-gap breakdown + a rule-based 90-day development plan for one role.
app.get('/api/career/skill-gap/:roleId', requireAuth, (req, res) => {
  const role = (db.careerRoles || []).find((r) => r.id === req.params.roleId || r.slug === req.params.roleId);
  if (!role) return res.status(404).json({ error: 'مسیر شغلی یافت نشد.' });

  const derived = Object.fromEntries(getDerivedSkills(req.user.id).map((s) => [s.skillId, s.level]));
  const required = getRoleRequiredSkills(role);

  const breakdown = required.map((r) => {
    const current = derived[r.skillId] || 0;
    return { ...r, current, gap: Math.max(0, Math.round((r.required - current) * 10) / 10) };
  });

  const enrolledIds = new Set(db.enrollments?.[req.user.id] || []);
  const gappedSkillIds = new Set(breakdown.filter((b) => b.gap > 0).map((b) => b.skillId));
  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  const planItems = [];
  Object.entries(db.courseSkills || {}).forEach(([courseId, skillIds]) => {
    const coversGap = skillIds.some((sid) => gappedSkillIds.has(sid));
    if (!coversGap || enrolledIds.has(courseId)) return;
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) return;
    planItems.push({
      courseId,
      title: course.title,
      skillsCovered: skillIds.filter((sid) => gappedSkillIds.has(sid)).map((sid) => skillsById[sid]?.name).filter(Boolean),
    });
  });

  res.json({
    role: { id: role.id, slug: role.slug, title: role.title, summary: role.summary },
    breakdown,
    developmentPlan: {
      durationDays: 90,
      items: planItems,
    },
  });
});

// ==================== Phase 10: Course Recommendations ====================
// Real, explainable recommendations only -- never a popularity guess or a
// fabricated "students also liked" list. Two real signals, in order:
// 1) the real skill gap toward the user's best-matching real career role
//    (same computation as the Skill Gap page, just without having to pick
//    a role first);
// 2) if that yields nothing (no career-role signal, or already fully
//    matched), real courses in the same department as a course the user
//    has actually completed.
function getCourseRecommendations(userId) {
  const derivedSkills = getDerivedSkills(userId);
  const derived = Object.fromEntries(derivedSkills.map((s) => [s.skillId, s.level]));
  const enrolledIds = new Set(db.enrollments?.[userId] || []);
  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));

  // With zero real evidence, every role would score 0% and the "best match"
  // would just be whichever role happens to come first in the list -- not a
  // real signal. Only use the career-gap path once there is at least one
  // real derived skill to base a "closest role" on.
  let bestRole = null;
  let bestMatchPct = -1;
  if (derivedSkills.length > 0) {
    (db.careerRoles || []).forEach((role) => {
      const { matchPct } = computeRoleMatchPct(role, derived);
      if (matchPct !== null && matchPct < 100 && matchPct > bestMatchPct) {
        bestMatchPct = matchPct;
        bestRole = role;
      }
    });
  }

  if (bestRole) {
    const required = getRoleRequiredSkills(bestRole);
    const gappedSkillIds = new Set(
      required.filter((r) => (derived[r.skillId] || 0) < r.required).map((r) => r.skillId)
    );
    const items = [];
    Object.entries(db.courseSkills || {}).forEach(([courseId, skillIds]) => {
      if (enrolledIds.has(courseId)) return;
      const covered = skillIds.filter((sid) => gappedSkillIds.has(sid));
      if (covered.length === 0) return;
      const course = db.courses.find((c) => c.id === courseId && c.status !== 'pending');
      if (!course) return;
      items.push({
        courseId,
        title: course.title,
        skillsCovered: covered,
        reason: `پوشش شکاف مهارتی مسیر «${bestRole.title}»: ${covered.map((sid) => skillsById[sid]?.name).filter(Boolean).join('، ')}`,
      });
    });
    if (items.length > 0) {
      return { basis: 'career-gap', roleId: bestRole.id, roleTitle: bestRole.title, items: items.slice(0, 3) };
    }
  }

  // Fallback: real courses in the same department as a course the user
  // actually completed, that they are not already enrolled in.
  const progress = db.progress?.[userId] || {};
  const completedDepts = new Set(
    Object.entries(progress)
      .filter(([, pct]) => Number(pct) >= 100)
      .map(([courseId]) => db.courses.find((c) => c.id === courseId)?.dept)
      .filter(Boolean)
  );
  const items = db.courses
    .filter((c) => c.status !== 'pending' && completedDepts.has(c.dept) && !enrolledIds.has(c.id))
    .slice(0, 3)
    .map((c) => ({
      courseId: c.id,
      title: c.title,
      skillsCovered: [],
      reason: `در همان حوزه یکی از دوره‌های تکمیل‌شده شما (${c.deptLabel})`,
    }));

  return { basis: items.length > 0 ? 'completed-department' : 'none', items };
}

app.get('/api/recommendations/courses', requireAuth, (req, res) => {
  const { items, ...rest } = getCourseRecommendations(req.user.id);
  res.json({ ...rest, items: items.map(({ skillsCovered: _skillsCovered, ...i }) => i) });
});

// Real best-matching career role for the user, with no fabricated tie-break:
// requires at least one real derived skill. Unlike getCourseRecommendations,
// a 100% match is a valid (and good) result here, not excluded.
function getNearestRoleInfo(userId) {
  const derivedSkills = getDerivedSkills(userId);
  if (derivedSkills.length === 0) return null;
  const derived = Object.fromEntries(derivedSkills.map((s) => [s.skillId, s.level]));

  let bestRole = null;
  let bestMatchPct = -1;
  (db.careerRoles || []).forEach((role) => {
    const { matchPct } = computeRoleMatchPct(role, derived);
    if (matchPct !== null && matchPct > bestMatchPct) {
      bestMatchPct = matchPct;
      bestRole = role;
    }
  });
  if (!bestRole) return null;

  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  const required = getRoleRequiredSkills(bestRole);
  const topGaps = required
    .map((r) => ({
      skillId: r.skillId,
      name: skillsById[r.skillId]?.name || r.skillId,
      current: derived[r.skillId] || 0,
      gap: Math.max(0, Math.round((r.required - (derived[r.skillId] || 0)) * 10) / 10),
    }))
    .filter((g) => g.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  return { roleId: bestRole.id, roleTitle: bestRole.title, matchPct: bestMatchPct, topGaps };
}

// ==================== Phase 11: Career Copilot ====================
// A single real-data summary screen -- every field here is read straight
// from evidence already computed elsewhere (Skill Graph, Career Explorer,
// Phase 10 recommendations, Assessment Center); nothing new is fabricated,
// this route only assembles it into one coherent view.
installResumeAssistant(app, requireAuth);

app.get('/api/copilot/summary', requireAuth, (req, res) => {
  const derivedSkills = getDerivedSkills(req.user.id);
  const badges = getEarnedBadges(derivedSkills);
  const nearestRole = getNearestRoleInfo(req.user.id);
  const { items: recommendedCoursesRaw } = getCourseRecommendations(req.user.id);
  const recommendedCourses = recommendedCoursesRaw.map(({ skillsCovered: _skillsCovered, ...c }) => c);

  let recommendedAssessment = null;
  const takenAssessmentIds = new Set(Object.keys(db.assessmentResults?.[req.user.id] || {}));
  const gapSkillIds = new Set((nearestRole?.topGaps || []).map((g) => g.skillId));
  const candidates = (db.assessments || []).filter((a) => !takenAssessmentIds.has(a.id));
  const gapMatch = candidates.find((a) => a.skillIds.some((sid) => gapSkillIds.has(sid)));
  const chosen = gapMatch || candidates[0] || null;
  if (chosen) {
    recommendedAssessment = {
      id: chosen.id,
      title: chosen.title,
      reason: gapMatch
        ? `مرتبط با شکاف مهارتی مسیر «${nearestRole.roleTitle}»`
        : 'هنوز در هیچ آزمون مهارتی شرکت نکرده‌اید',
    };
  }

  res.json({
    derivedSkillCount: derivedSkills.length,
    badgeCount: badges.length,
    nearestRole,
    recommendedCourses,
    recommendedAssessment,
  });
});

// ==================== Phase 4: Evidence-based Job Matching ====================
// Real evidence match between a user and a job, via the job's linked career
// role (Phase 1). Shared by the student-facing evidence-match route below
// and (Phase 14) the employer ATS view, now that applications carry a real
// userId and this signal can be shown to employers too.
function getJobEvidenceMatch(userId, jobId) {
  const job = (db.jobs || []).find((j) => j.id === jobId);
  if (!job) return null;
  const role = (db.careerRoles || []).find((r) => (r.relatedJobIds || []).includes(job.id));
  if (!role) {
    return {
      matchPct: null,
      basis: 'none',
      selfDeclaredMatch: 0,
      assessedMatch: 0,
      evidenceBackedMatch: 0,
      verifiedMatch: 0,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const derivedList = getDerivedSkills(userId);
  const derivedBySkill = Object.fromEntries(derivedList.map((s) => [s.skillId, s]));
  const derivedLevels = Object.fromEntries(derivedList.map((s) => [s.skillId, s.level]));
  const { matchPct } = computeRoleMatchPct(role, derivedLevels);

  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  const profile = db.professionalProfiles?.[userId];
  const declaredSet = new Set(
    [
      ...(Array.isArray(profile?.skills) ? profile.skills : []),
      ...(profile?.headline ? [profile.headline] : []),
    ]
      .map((s) => String(s).trim().toLowerCase())
      .filter(Boolean)
  );
  const userCertCourseIds = new Set(
    (db.certificates || []).filter((c) => c.userId === userId && c.courseId).map((c) => c.courseId)
  );

  const entries = Object.entries(role.requiredLevels || {});
  let selfDeclaredSum = 0;
  let assessedSum = 0;
  let evidenceBackedSum = 0;
  let verifiedSum = 0;
  const matchedSkills = [];
  const missingSkills = [];

  entries.forEach(([skillId, reqLevel]) => {
    const skillInfo = skillsById[skillId];
    const skillName = skillInfo?.name || skillId;
    const derivedEntry = derivedBySkill[skillId];
    const level = derivedEntry?.level || 0;
    const ratio = reqLevel > 0 ? Math.min(1, level / reqLevel) : 0;
    const sources = derivedEntry?.evidence ? derivedEntry.evidence.split('+') : [];

    const hasSelfDeclared =
      level > 0 ||
      declaredSet.has(skillId.toLowerCase()) ||
      declaredSet.has(skillName.toLowerCase());
    if (hasSelfDeclared) selfDeclaredSum += level > 0 ? Math.max(0.5, ratio) : 0.7;

    if (sources.includes('assessment')) assessedSum += ratio;
    if (sources.includes('course') || sources.includes('assessment') || sources.includes('lab')) {
      evidenceBackedSum += ratio;
    }

    const hasCertForSkill = Array.from(userCertCourseIds).some((cid) =>
      (db.courseSkills?.[cid] || []).includes(skillId)
    );
    if (hasCertForSkill || sources.includes('lab') || level >= BADGE_LEVEL_THRESHOLD) {
      verifiedSum += ratio;
    }

    if (level >= reqLevel) {
      matchedSkills.push({
        skillId,
        name: skillName,
        level,
        requiredLevel: reqLevel,
        evidence: derivedEntry?.evidence || '',
      });
    } else {
      missingSkills.push({
        skillId,
        name: skillName,
        currentLevel: level,
        requiredLevel: reqLevel,
        gap: Math.max(0, Math.round((reqLevel - level) * 10) / 10),
      });
    }
  });

  const denom = Math.max(1, entries.length);
  return {
    matchPct,
    basis: 'career-role',
    roleId: role.id,
    roleTitle: role.title,
    selfDeclaredMatch: Math.round((selfDeclaredSum / denom) * 100),
    assessedMatch: Math.round((assessedSum / denom) * 100),
    evidenceBackedMatch: Math.round((evidenceBackedSum / denom) * 100),
    verifiedMatch: Math.round((verifiedSum / denom) * 100),
    matchedSkills,
    missingSkills,
  };
}

app.get('/api/jobs/:id/evidence-match', requireAuth, (req, res) => {
  const result = getJobEvidenceMatch(req.user.id, req.params.id);
  if (!result) return res.status(404).json({ error: 'فرصت شغلی یافت نشد.' });
  res.json(result);
});

// ==================== Phase 5: Course Community Q&A + Reputation ====================
// Reputation is never stored -- it is always recomputed from the real
// helpfulBy marks on real answers, so it can never drift or be faked.

function publicQuestion(q) {
  return {
    id: q.id,
    courseId: q.courseId,
    authorName: q.authorName,
    title: q.title,
    body: q.body,
    createdAt: q.createdAt,
    answers: (q.answers || []).map((a) => ({
      id: a.id,
      authorName: a.authorName,
      isInstructor: !!a.isInstructor,
      body: a.body,
      createdAt: a.createdAt,
      helpfulCount: (a.helpfulBy || []).length,
    })),
  };
}

function getReputationForUser(userId) {
  let helpfulReceived = 0;
  let answersGiven = 0;
  (db.courseQuestions || []).forEach((q) => {
    (q.answers || []).forEach((a) => {
      if (a.userId === userId) {
        answersGiven += 1;
        helpfulReceived += (a.helpfulBy || []).length;
      }
    });
  });
  return { helpfulReceived, answersGiven };
}

app.get('/api/courses/:id/questions', (req, res) => {
  const questions = (db.courseQuestions || [])
    .filter((q) => q.courseId === req.params.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(publicQuestion);
  res.json({ questions });
});

app.post('/api/courses/:id/questions', requireAuth, (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  const { title, body } = req.body || {};
  if (!title || !String(title).trim()) return res.status(400).json({ error: 'عنوان سوال الزامی است.' });

  const question = {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    courseId: course.id,
    userId: req.user.id,
    authorName: req.user.name,
    title: String(title).slice(0, 200),
    body: String(body || '').slice(0, 2000),
    answers: [],
    createdAt: new Date().toISOString(),
  };
  if (!db.courseQuestions) db.courseQuestions = [];
  db.courseQuestions.push(question);
  saveDb();
  res.status(201).json({ question: publicQuestion(question) });
});

app.post('/api/courses/:courseId/questions/:questionId/answers', requireAuth, (req, res) => {
  const question = (db.courseQuestions || []).find(
    (q) => q.id === req.params.questionId && q.courseId === req.params.courseId
  );
  if (!question) return res.status(404).json({ error: 'سوال یافت نشد.' });
  const { body } = req.body || {};
  if (!body || !String(body).trim()) return res.status(400).json({ error: 'متن پاسخ الزامی است.' });

  const answer = {
    id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: req.user.id,
    authorName: req.user.name,
    isInstructor: req.user.role === 'instructor' || req.user.role === 'admin',
    body: String(body).slice(0, 2000),
    helpfulBy: [],
    createdAt: new Date().toISOString(),
  };
  question.answers.push(answer);
  saveDb();
  res.status(201).json({ question: publicQuestion(question) });
});

app.post('/api/courses/:courseId/questions/:questionId/answers/:answerId/helpful', requireAuth, (req, res) => {
  const question = (db.courseQuestions || []).find(
    (q) => q.id === req.params.questionId && q.courseId === req.params.courseId
  );
  if (!question) return res.status(404).json({ error: 'سوال یافت نشد.' });
  const answer = question.answers.find((a) => a.id === req.params.answerId);
  if (!answer) return res.status(404).json({ error: 'پاسخ یافت نشد.' });
  if (answer.userId === req.user.id) {
    return res.status(400).json({ error: 'نمی توانید پاسخ خودتان را مفید علامت بزنید.' });
  }
  if (!answer.helpfulBy) answer.helpfulBy = [];
  const idx = answer.helpfulBy.indexOf(req.user.id);
  if (idx === -1) answer.helpfulBy.push(req.user.id);
  else answer.helpfulBy.splice(idx, 1);
  saveDb();
  res.json({ question: publicQuestion(question) });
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
  const trackingCode = `CORP-${Date.now().toString().slice(-6)}`;
  const inquiry = {
    id: `corp-${Date.now()}`,
    trackingCode,
    company: company.trim(),
    contactName: contactName.trim(),
    phone: phone.trim(),
    teamSize,
    topic,
    notes: notes || '',
    status: 'دریافت شده',
    assignedUnit: 'واحد آموزش سازمانی',
    createdAt: new Date().toISOString(),
  };
  db.corporateInquiries.unshift(inquiry);
  saveDb();
  res.status(201).json({ inquiry });
});

// ==================== Phase 6: Corporate Academy (team + assignments) ====================
// Real org linkage only -- an employee joins with a real invite code typed by
// their employer; no fake team members or pre-seeded organizations.

function genInviteCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

app.post('/api/corporate/invite-code', requireRole('employer', 'admin'), (req, res) => {
  const employer = db.users.find((u) => u.id === req.user.id);
  if (!employer) return res.status(404).json({ error: 'کاربر یافت نشد.' });
  if (!employer.orgInviteCode) {
    employer.orgInviteCode = genInviteCode();
    saveDb();
  }
  res.json({ code: employer.orgInviteCode });
});

app.post('/api/corporate/join', requireAuth, (req, res) => {
  if (req.user.role === 'employer' || req.user.role === 'admin') {
    return res.status(400).json({ error: 'حساب کارفرما نمی تواند به یک سازمان دیگر بپیوندد.' });
  }
  const { code } = req.body || {};
  const employer = db.users.find((u) => u.orgInviteCode && u.orgInviteCode === String(code || '').trim().toUpperCase());
  if (!employer) return res.status(404).json({ error: 'کد دعوت نامعتبر است.' });

  const me = db.users.find((u) => u.id === req.user.id);
  if (!me) return res.status(404).json({ error: 'کاربر یافت نشد.' });
  me.orgId = employer.id;
  saveDb();
  res.json({ orgName: employer.name });
});

app.get('/api/corporate/team', requireRole('employer', 'admin'), (req, res) => {
  const members = db.users
    .filter((u) => u.orgId === req.user.id)
    .map((u) => ({
      id: u.id,
      name: u.name,
      skills: getDerivedSkills(u.id),
      assignedCourses: (db.courseAssignments?.[u.id] || []).map((a) => {
        const course = db.courses.find((c) => c.id === a.courseId);
        return { courseId: a.courseId, title: course?.title || a.courseId, assignedAt: a.assignedAt };
      }),
    }));
  res.json({ members });
});

app.post('/api/corporate/team/:userId/assign-course', requireRole('employer', 'admin'), (req, res) => {
  const member = db.users.find((u) => u.id === req.params.userId && u.orgId === req.user.id);
  if (!member) return res.status(404).json({ error: 'این کاربر عضو تیم شما نیست.' });
  const { courseId } = req.body || {};
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });

  if (!db.courseAssignments) db.courseAssignments = {};
  if (!db.courseAssignments[member.id]) db.courseAssignments[member.id] = [];
  if (db.courseAssignments[member.id].some((a) => a.courseId === courseId)) {
    return res.status(409).json({ error: 'این دوره قبلا به این فرد محول شده است.' });
  }
  db.courseAssignments[member.id].push({ courseId, assignedBy: req.user.id, assignedAt: new Date().toISOString() });
  saveDb();
  res.status(201).json({ ok: true });
});

// ==================== Phase 8: Assessment Center ====================
// Real standalone skill assessments. Questions are public; correct answers
// are never sent to the client before grading, and results are always
// graded server-side against the same real question bank used here.
const ASSESSMENT_PASS_RATIO = 0.6;

app.get('/api/assessments', (_req, res) => {
  const list = (db.assessments || []).map((a) => ({
    id: a.id,
    title: a.title,
    type: a.type,
    dept: a.dept,
    durationMin: a.durationMin,
    skillIds: a.skillIds,
    questionCount: a.questions.length,
  }));
  res.json({ assessments: list });
});

app.get('/api/assessments/:id', (req, res) => {
  const assessment = (db.assessments || []).find((a) => a.id === req.params.id);
  if (!assessment) return res.status(404).json({ error: 'ارزیابی یافت نشد.' });
  res.json({
    id: assessment.id,
    title: assessment.title,
    type: assessment.type,
    dept: assessment.dept,
    durationMin: assessment.durationMin,
    skillIds: assessment.skillIds,
    questions: assessment.questions.map((q) => ({ id: q.id, text: q.text, options: q.options })),
  });
});

app.post('/api/assessments/:id/submit', requireAuth, (req, res) => {
  const assessment = (db.assessments || []).find((a) => a.id === req.params.id);
  if (!assessment) return res.status(404).json({ error: 'ارزیابی یافت نشد.' });
  const { answers } = req.body || {};
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'پاسخ‌ها ارسال نشده است.' });
  }

  let score = 0;
  const correctAnswers = {};
  const strengths = [];
  const weaknesses = [];
  assessment.questions.forEach((q) => {
    correctAnswers[q.id] = q.correctIndex;
    if (Number(answers[q.id]) === q.correctIndex) {
      score += 1;
      strengths.push(q.text);
    } else {
      weaknesses.push(q.text);
    }
  });
  const total = assessment.questions.length;
  const scorePercent = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = score / total >= ASSESSMENT_PASS_RATIO;

  const skillsById = Object.fromEntries((db.skills || []).map((s) => [s.id, s]));
  const skillIds = Array.isArray(assessment.skillIds) ? assessment.skillIds : [];
  const skillEvidence = skillIds.map((sid) => ({
    skillId: sid,
    skillName: skillsById[sid]?.name || sid,
    status: passed ? 'verified' : 'developing',
    scorePercent,
  }));
  const skillGap = passed
    ? []
    : skillIds.map((sid) => ({
        skillId: sid,
        skillName: skillsById[sid]?.name || sid,
        gapLevel: Math.max(1, Math.round((ASSESSMENT_PASS_RATIO * 100 - scorePercent) / 10)),
      }));

  const courseEntries = Object.entries(db.courseSkills || {});
  const matchingCourseId = courseEntries.find(([, sids]) =>
    Array.isArray(sids) && sids.some((sid) => skillIds.includes(sid))
  )?.[0];
  const matchedCourse = matchingCourseId ? db.courses.find((c) => c.id === matchingCourseId) : null;
  const recommendedCourse = matchedCourse
    ? { id: matchedCourse.id, title: matchedCourse.title, price: matchedCourse.price }
    : null;

  const competenciesById = Object.fromEntries((db.competencies || []).map((c) => [c.id, c]));
  const careerRelevance = (db.careerRoles || [])
    .filter((role) => {
      const roleSkills = new Set([
        ...Object.keys(role.requiredLevels || {}),
        ...(role.competencyIds || []).flatMap((cid) => competenciesById[cid]?.skillIds || []),
      ]);
      return skillIds.some((sid) => roleSkills.has(sid));
    })
    .map((role) => ({ id: role.id, title: role.title, slug: role.slug }));

  const recommendedAction = passed
    ? 'مهارت شما در پروفایل حرفه‌ای ثبت شد؛ می‌توانید فرصت‌های شغلی مرتبط را بررسی و درخواست دهید.'
    : recommendedCourse
    ? `برای پوشش شکاف مهارتی، دوره «${recommendedCourse.title}» را بگذرانید و سپس مجدداً در آزمون شرکت کنید.`
    : 'سرفصل‌های مرتبط با سوالات نادرست را مرور کرده و دوباره در ارزیابی شرکت کنید.';

  if (!db.assessmentResults) db.assessmentResults = {};
  if (!db.assessmentResults[req.user.id]) db.assessmentResults[req.user.id] = {};
  db.assessmentResults[req.user.id][assessment.id] = {
    score,
    total,
    scorePercent,
    passed,
    strengths,
    weaknesses,
    skillEvidence,
    skillGap,
    recommendedAction,
    recommendedCourse,
    careerRelevance,
    submittedAt: new Date().toISOString(),
  };
  saveDb();

  res.json({
    score,
    total,
    scorePercent,
    passed,
    correctAnswers,
    strengths,
    weaknesses,
    skillEvidence,
    skillGap,
    recommendedAction,
    recommendedCourse,
    careerRelevance,
  });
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
    packages: db.packages || [],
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

const CERTIFICATE_TYPES = ['completion', 'achievement', 'competency_badge'];

app.post('/api/certificates', requireRole('admin'), (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!code) return res.status(400).json({ error: 'کد گواهینامه الزامی است.' });
  const certType = CERTIFICATE_TYPES.includes(req.body?.type) ? req.body.type : 'completion';
  // A duplicate code would make GET /api/certificates/verify return the
  // wrong person's certificate (it looks up the first match) -- the whole
  // point of that endpoint is proving who a code really belongs to.
  if ((db.certificates || []).some((c) => c.code === code)) {
    return res.status(409).json({ error: 'این کد گواهینامه قبلا استفاده شده است.' });
  }
  const userId = req.body?.userId ? String(req.body.userId) : undefined;
  const courseId = req.body?.courseId ? String(req.body.courseId) : undefined;
  if (
    userId &&
    courseId &&
    (db.certificates || []).some(
      (c) => c.userId === userId && c.courseId === courseId && (c.type || 'completion') === certType
    )
  ) {
    return res.status(409).json({ error: 'این نوع گواهینامه قبلاً برای این فراگیر و دوره صادر شده است.' });
  }
  const cert = {
    ...req.body,
    code,
    type: certType,
    verificationUrl: req.body?.verificationUrl || `https://academy.plusmaco.ir/verify?code=${code}`,
    evidence: req.body?.evidence || {
      source: 'admin_grant',
      issuedBy: req.user.id,
      issuedAt: new Date().toISOString(),
    },
  };
  db.certificates.unshift(cert);
  appendAuditLog({
    action: 'certificate_admin_issued',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'certificate',
    targetId: code,
    metadata: { type: certType, userId: userId || null, courseId: courseId || null },
  });
  saveDb();
  res.status(201).json({ certificate: cert });
});

// Phase E: PII-free product analytics endpoint
const ANALYTICS_EVENTS_CAP = 5000;
const PII_KEYS = new Set(['email', 'phone', 'mobile', 'name', 'fullname', 'password', 'token', 'ip', 'useragent']);

app.post('/api/analytics/event', (req, res) => {
  const { event, path: routePath, category, label, meta } = req.body || {};
  const cleanEvent = String(event || '').trim().slice(0, 80);
  if (!cleanEvent) {
    return res.status(400).json({ error: 'نام رویداد الزامی است.' });
  }
  const safeMeta = {};
  if (meta && typeof meta === 'object' && !Array.isArray(meta)) {
    Object.entries(meta).forEach(([k, v]) => {
      if (PII_KEYS.has(String(k).toLowerCase())) return;
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        safeMeta[String(k).slice(0, 40)] = typeof v === 'string' ? v.slice(0, 120) : v;
      }
    });
  }
  db.analyticsEvents = db.analyticsEvents || [];
  db.analyticsEvents.push({
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    event: cleanEvent,
    path: String(routePath || '').slice(0, 200),
    category: String(category || '').slice(0, 60),
    label: String(label || '').slice(0, 120),
    meta: safeMeta,
    timestamp: new Date().toISOString(),
  });
  if (db.analyticsEvents.length > ANALYTICS_EVENTS_CAP) {
    db.analyticsEvents = db.analyticsEvents.slice(db.analyticsEvents.length - ANALYTICS_EVENTS_CAP);
  }
  saveDb();
  res.status(202).json({ ok: true });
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

// ==================== COURSE VERSIONING & UPDATE POLICY (A09) ====================
app.get('/api/courses/:id/versions', (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  const user = extractAuthUser(req);
  const isPrivileged = user?.role === 'admin' || (course.ownerId && user?.id === course.ownerId);
  const versions = Array.isArray(course.versions) && course.versions.length > 0
    ? course.versions
    : [
        {
          versionId: `${course.id}-v1.0.0`,
          version: course.version || '1.0.0',
          status: course.status === 'published' ? 'published' : 'draft',
          changelog: 'نسخه پایه دوره',
          updatePolicy: course.updatePolicy || 'free_updates',
          publishedAt: course.publishedAt || null,
        },
      ];
  const visibleVersions = isPrivileged
    ? versions
    : versions.filter((v) => v.status === 'published' || v.status === 'retired');
  res.json({
    courseId: course.id,
    currentVersion: course.version || '1.0.0',
    updatePolicy: course.updatePolicy || 'free_updates',
    versions: visibleVersions,
  });
});

app.post('/api/courses/:id/versions', requireRole('instructor', 'admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  if (!courseOwnedBy(course, req.user)) {
    return res.status(403).json({ error: 'شما مجوز ایجاد نسخه جدید برای این دوره را ندارید.' });
  }
  const { version, changelog, updatePolicy, submitForReview, snapshot } = req.body || {};
  const cleanVersion = String(version || '').trim();
  if (!cleanVersion) return res.status(400).json({ error: 'شماره نسخه (مثلا 1.1.0) الزامی است.' });
  if (!Array.isArray(course.versions)) {
    course.versions = [
      {
        versionId: `${course.id}-v${course.version || '1.0.0'}`,
        version: course.version || '1.0.0',
        status: course.status === 'published' ? 'published' : 'draft',
        changelog: 'نسخه اولیه دوره',
        updatePolicy: course.updatePolicy || 'free_updates',
        publishedAt: course.publishedAt || new Date().toISOString(),
        snapshot: {
          title: course.title,
          desc: course.desc,
          syllabus: course.syllabus,
          priceNum: course.priceNum,
          deliveryType: course.deliveryType,
          format: course.format,
        },
      },
    ];
  }
  if (course.versions.some((v) => v.version === cleanVersion)) {
    return res.status(409).json({ error: 'این شماره نسخه قبلا ثبت شده است.' });
  }
  const newVer = {
    versionId: `${course.id}-v${cleanVersion}-${Date.now()}`,
    version: cleanVersion,
    status: submitForReview ? 'review' : 'draft',
    changelog: String(changelog || 'به‌روزرسانی محتوای دوره').trim(),
    updatePolicy: updatePolicy || course.updatePolicy || 'free_updates',
    createdBy: req.user.id,
    createdAt: new Date().toISOString(),
    snapshot: {
      title: snapshot?.title?.trim() || course.title,
      desc: snapshot?.desc?.trim() || course.desc,
      syllabus: Array.isArray(snapshot?.syllabus) ? snapshot.syllabus : course.syllabus,
      priceNum: snapshot?.priceNum !== undefined ? Number(snapshot.priceNum) : course.priceNum,
      deliveryType: snapshot?.deliveryType || course.deliveryType,
      format: snapshot?.format || course.format,
    },
  };
  course.versions.unshift(newVer);
  appendAuditLog({
    action: 'course_version_created',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'course_version',
    targetId: newVer.versionId,
    metadata: { courseId: course.id, version: cleanVersion, status: newVer.status },
  });
  saveDb();
  res.status(201).json({ version: newVer });
});

app.patch('/api/admin/courses/:id/versions/:versionId/review', requireRole('admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  const ver = (course.versions || []).find((v) => v.versionId === req.params.versionId);
  if (!ver) return res.status(404).json({ error: 'نسخه مورد نظر یافت نشد.' });
  const { decision, reason } = req.body || {};
  if (decision === 'approve') {
    (course.versions || []).forEach((v) => {
      if (v.status === 'published') v.status = 'retired';
    });
    ver.status = 'published';
    ver.publishedAt = new Date().toISOString();
    ver.approvedBy = req.user.id;
    course.version = ver.version;
    course.updatePolicy = ver.updatePolicy || course.updatePolicy || 'free_updates';
    if (ver.snapshot) {
      course.title = ver.snapshot.title || course.title;
      course.desc = ver.snapshot.desc || course.desc;
      course.syllabus = ver.snapshot.syllabus || course.syllabus;
      if (ver.snapshot.priceNum !== undefined) course.priceNum = ver.snapshot.priceNum;
      course.deliveryType = ver.snapshot.deliveryType || course.deliveryType;
      course.format = ver.snapshot.format || course.format;
    }
    appendAuditLog({
      action: 'course_version_published',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetType: 'course_version',
      targetId: ver.versionId,
      metadata: { courseId: course.id, version: ver.version },
    });
    saveDb();
    return res.json({ course, version: ver });
  }
  ver.status = 'draft';
  ver.rejectionReason = String(reason || 'نیازمند اصلاح در بازبینی علمی').trim();
  appendAuditLog({
    action: 'course_version_rejected',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'course_version',
    targetId: ver.versionId,
    metadata: { courseId: course.id, reason: ver.rejectionReason },
  });
  saveDb();
  res.json({ course, version: ver });
});

app.post('/api/admin/courses/:id/versions/:versionId/rollback', requireRole('admin'), (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'دوره یافت نشد.' });
  const target = (course.versions || []).find((v) => v.versionId === req.params.versionId);
  if (!target) return res.status(404).json({ error: 'نسخه هدف یافت نشد.' });
  (course.versions || []).forEach((v) => {
    if (v.status === 'published') v.status = 'retired';
  });
  target.status = 'published';
  course.version = target.version;
  course.updatePolicy = target.updatePolicy || course.updatePolicy || 'free_updates';
  if (target.snapshot) {
    course.title = target.snapshot.title || course.title;
    course.desc = target.snapshot.desc || course.desc;
    course.syllabus = target.snapshot.syllabus || course.syllabus;
    if (target.snapshot.priceNum !== undefined) course.priceNum = target.snapshot.priceNum;
    course.deliveryType = target.snapshot.deliveryType || course.deliveryType;
    course.format = target.snapshot.format || course.format;
  }
  appendAuditLog({
    action: 'course_version_rollback',
    actorId: req.user.id,
    actorRole: req.user.role,
    targetType: 'course_version',
    targetId: target.versionId,
    metadata: { courseId: course.id, version: target.version },
  });
  saveDb();
  res.json({ course, activeVersion: target });
});

// ==================== DYNAMIC SITEMAP (A11) ====================
function buildDynamicSitemapXml() {
  const base = 'https://academy.plusmaco.ir';
  const staticPaths = [
    { path: '/', priority: '1.0' },
    { path: '/courses', priority: '0.9' },
    { path: '/packages', priority: '0.85' },
    { path: '/jobs', priority: '0.9' },
    { path: '/mentors', priority: '0.85' },
    { path: '/employers', priority: '0.85' },
    { path: '/paths', priority: '0.85' },
    { path: '/media', priority: '0.8' },
    { path: '/articles', priority: '0.8' },
    { path: '/resources', priority: '0.8' },
    { path: '/calendar', priority: '0.75' },
    { path: '/instructors', priority: '0.75' },
    { path: '/corporate', priority: '0.8' },
    { path: '/free-lessons', priority: '0.75' },
    { path: '/verify', priority: '0.7' },
    { path: '/career/explore', priority: '0.75' },
    { path: '/terms', priority: '0.6' },
    { path: '/about', priority: '0.5' },
    { path: '/privacy', priority: '0.3' },
    { path: '/support', priority: '0.5' },
  ];
  const urls = staticPaths.map((u) => `  <url><loc>${base}${u.path}</loc><priority>${u.priority}</priority></url>`);
  (db.courses || [])
    .filter((c) => c.status === 'published')
    .forEach((c) => urls.push(`  <url><loc>${base}/courses/${encodeURIComponent(c.id)}</loc><priority>0.85</priority></url>`));
  (db.packages || [])
    .filter((p) => p.status === 'published')
    .forEach((p) => urls.push(`  <url><loc>${base}/packages/${encodeURIComponent(p.id)}</loc><priority>0.8</priority></url>`));
  (db.jobs || [])
    .filter((j) => j.status === 'active')
    .forEach((j) => urls.push(`  <url><loc>${base}/jobs/${encodeURIComponent(j.id)}</loc><priority>0.75</priority></url>`));
  (db.articles || [])
    .filter((a) => !a.status || a.status === 'published')
    .forEach((a) => urls.push(`  <url><loc>${base}/articles/${encodeURIComponent(a.id)}</loc><priority>0.75</priority></url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

app.get('/api/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(buildDynamicSitemapXml());
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(buildDynamicSitemapXml());
});

// 404 for any unmatched /api route -- keep the JSON shape consistent instead
// of falling through to Express's default HTML 404 page.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'مسیر درخواستی یافت نشد.' });
});

// Centralized error handler (must be registered last). Without this, an
// error passed to next() -- e.g. multer's fileFilter rejection, or a bad
// JSON body from express.json() -- falls through to Express's default
// handler, which in a non-production NODE_ENV echoes the error's stack
// trace back in the HTML response. Always log server-side and always
// return a plain JSON message to the client, with no stack trace, status
// text, or other internal detail, regardless of environment.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Unhandled request error:', err);
  if (res.headersSent) return;
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({ error: 'حجم درخواست بیش از حد مجاز است.' });
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'حجم فایل بیش از حد مجاز (۲۰۰ مگابایت) است.' });
  }
  if (err instanceof SyntaxError && err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'بدنه درخواست معتبر نیست.' });
  }
  // A deliberately thrown, user-facing validation error (e.g. multer's
  // fileFilter rejection above) is marked explicitly -- safe to return its
  // message as-is, as 400. Anything else is an unexpected error: never
  // echo its message or stack back to the client.
  if (err?.isClientValidationError) {
    return res.status(err.statusCode || 400).json({ error: err.message });
  }
  res.status(500).json({ error: 'خطای غیرمنتظره سرور رخ داد.' });
});

export { app, evaluateCourseReadiness, hasLmsAccess, buildDynamicSitemapXml };

if (process.env.ACADEMY_NO_LISTEN !== '1') {
  app.listen(PORT, HOST, () => {
    console.log(`plusma-academy-api listening on http://${HOST}:${PORT}`);
  });
}
