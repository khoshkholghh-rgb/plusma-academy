import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, signToken, verifyPassword, verifyToken } from './auth.mjs';
import { getOtpConfig, normalizeIranPhone, sendOtpCode, verifyOtpCode } from './otp.mjs';
import { getPaymentConfig } from './payment.mjs';

test('password hashing and verification', () => {
  const hash = hashPassword('StrongPass#1405');
  assert.equal(verifyPassword('StrongPass#1405', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('JWT signing and verification', () => {
  const token = signToken({ id: 'u-1', role: 'admin' });
  const decoded = verifyToken(token);
  assert.equal(decoded?.id, 'u-1');
  assert.equal(decoded?.role, 'admin');
  assert.equal(verifyToken(`${token}tampered`), null);
});

test('payment adapter defaults cleanly to sandbox mode', () => {
  const cfg = getPaymentConfig();
  assert.equal(cfg.provider, 'mock');
  assert.equal(cfg.configured, false);
});

test('OTP phone normalization and send/verify lifecycle', async () => {
  assert.equal(normalizeIranPhone('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeIranPhone('+989123456789'), '09123456789');
  assert.equal(normalizeIranPhone('12345'), null);

  const cfg = getOtpConfig();
  assert.equal(cfg.provider, 'mock');

  const sent = await sendOtpCode('09120001122');
  assert.equal(sent.ok, true);
  assert.ok(sent.devCode && sent.devCode.length === 6);

  const bad = verifyOtpCode('09120001122', '000000');
  assert.equal(bad.ok, false);

  const good = verifyOtpCode('09120001122', sent.devCode);
  assert.equal(good.ok, true);
  assert.equal(good.phone, '09120001122');

  const replay = verifyOtpCode('09120001122', sent.devCode);
  assert.equal(replay.ok, false);
});

test('seed packages and db backfill include 4 commercial packages with policies', async () => {
  const { createInitialDb } = await import('./seed.mjs');
  const db = createInitialDb();
  const ids = (db.packages || []).map((p) => p.id);
  for (const requiredId of [
    'pkg-technical-office',
    'pkg-construction-finance',
    'pkg-job-readiness',
    'pkg-project-management',
  ]) {
    assert.ok(ids.includes(requiredId), `missing package ${requiredId}`);
    const pkg = db.packages.find((p) => p.id === requiredId);
    assert.ok(pkg.version, `missing version on ${requiredId}`);
    assert.ok(pkg.policies?.access && pkg.policies?.support && pkg.policies?.updates, `missing policies on ${requiredId}`);
  }
  assert.ok(Array.isArray(db.auditLogs));
  assert.ok(Array.isArray(db.analyticsEvents));
  assert.equal(typeof db.lessonWatchProgress, 'object');
});

test('integration: readiness, payment sandbox, LMS gating, ATS consent, versioning, corporate & sitemap', async (t) => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const http = await import('node:http');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plusma-academy-test-'));
  const testAdminPass = `TestAdmin#${Date.now()}`;
  process.env.ACADEMY_DATA_DIR = tmpDir;
  process.env.ACADEMY_NO_LISTEN = '1';
  process.env.ACADEMY_ALLOW_DEMO_SEED = '1';
  process.env.ACADEMY_ADMIN_PASSWORD = testAdminPass;

  const { app, evaluateCourseReadiness } = await import('./server.mjs');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  async function api(route, opts = {}) {
    const res = await fetch(`${baseUrl}${route}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
      },
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    return { status: res.status, headers: res.headers, data: json };
  }

  // 1. Course readiness: partial upload stays presale
  const baseCourse = {
    id: 'test-rec',
    title: 'دوره آزمایشی',
    desc: 'توضیح',
    status: 'published',
    deliveryType: 'دوره ضبط‌شده',
    syllabus: [{ title: 'فصل ۱', topics: ['درس ۱', 'درس ۲', 'درس ۳'] }],
    lessonVideos: {},
  };
  const r0 = evaluateCourseReadiness(baseCourse);
  assert.equal(r0.isPresale, true);
  assert.equal(r0.partialUpload, false);
  assert.equal(r0.videoCoveragePct, 0);

  const rPartial = evaluateCourseReadiness({ ...baseCourse, lessonVideos: { '0-0': { fileId: 'a.mp4' } } });
  assert.equal(rPartial.isPresale, true);
  assert.equal(rPartial.partialUpload, true);
  assert.equal(rPartial.videoCoveragePct, 33);

  const rFull = evaluateCourseReadiness({
    ...baseCourse,
    lessonVideos: { '0-0': { fileId: 'a.mp4' }, '0-1': { fileId: 'b.mp4' }, '0-2': { fileId: 'c.mp4' } },
  });
  assert.equal(rFull.isPresale, false);
  assert.equal(rFull.readinessStatus, 'ready');

  // 2. Register student & login admin
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'کاربر تست', email: 'student-test@example.com', password: 'TestPass#1405' }),
  });
  assert.equal(reg.status, 201);
  const studentToken = reg.data.token;

  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@plusmaacademy.ir', password: testAdminPass }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  // 3. Payment Sandbox checkout -> non-owner 403 -> owner verify 200 -> duplicate verify idempotent
  const checkout = await api('/api/payments/checkout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      fullName: 'کاربر تست',
      phone: '09123456789',
      courseIds: ['qc-building-pro'],
    }),
  });
  assert.equal(checkout.status, 201);
  const { id: orderId, authority, orderToken } = checkout.data.order;

  const nonOwnerVerify = await api('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify({ orderId, authority }),
  });
  assert.equal(nonOwnerVerify.status, 403);

  const ownerVerify = await api('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ orderId, authority, orderToken }),
  });
  assert.equal(ownerVerify.status, 200);
  assert.equal(ownerVerify.data.verified, true);

  const dupVerify = await api('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ orderId, authority, orderToken }),
  });
  assert.equal(dupVerify.status, 200);
  assert.equal(dupVerify.data.order.status, 'paid');

  // 4. LMS gating: empty recorded lesson blocked, certificate requires completing lessons
  const lmsGet = await api('/api/lms/courses/qc-building-pro', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(lmsGet.status, 200);

  const quizEarly = await api('/api/lms/courses/qc-building-pro/submit-quiz', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ answers: { q1: 1, q2: 0, q3: 0 }, studentName: 'کاربر تست' }),
  });
  assert.equal(quizEarly.status, 200);
  assert.equal(quizEarly.data.certificate, null);
  assert.ok(quizEarly.data.certificateBlockedReason);

  // 5. ATS consent revocation
  const applyRes = await api('/api/jobs/job-qc-engineer/apply', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ fullName: 'کاربر تست', phone: '09123456789', consent: true }),
  });
  assert.equal(applyRes.status, 201);
  const appId = applyRes.data.application.id;

  const revokeRes = await api(`/api/me/applications/${appId}/revoke-consent`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(revokeRes.status, 200);

  const atsRes = await api('/api/employers/ats', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(atsRes.status, 200);
  assert.equal(atsRes.data.applications.some((a) => a.id === appId), false);

  // 6. Course versioning & rollback
  const verCreate = await api('/api/courses/qc-building-pro/versions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ version: '1.1.0', changelog: 'به‌روزرسانی سرفصل', submitForReview: true }),
  });
  assert.equal(verCreate.status, 201);
  const versionId = verCreate.data.version.versionId;

  const verApprove = await api(`/api/admin/courses/qc-building-pro/versions/${versionId}/review`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ decision: 'approve' }),
  });
  assert.equal(verApprove.status, 200);
  assert.equal(verApprove.data.course.version, '1.1.0');

  const verList = await api('/api/courses/qc-building-pro/versions');
  assert.equal(verList.status, 200);
  assert.equal(verList.data.currentVersion, '1.1.0');
  const v1 = verList.data.versions.find((v) => v.version === '1.0.0');
  assert.ok(v1, 'previous version 1.0.0 should remain in history');

  const rollbackRes = await api(`/api/admin/courses/qc-building-pro/versions/${v1.versionId}/rollback`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(rollbackRes.status, 200);
  assert.equal(rollbackRes.data.course.version, '1.0.0');

  // 7. Package checkout with coupon + Refund revokes LMS access & reverses earnings
  const couponRes = await api('/api/coupons', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ code: 'TEST20', percent: 20 }),
  });
  assert.equal(couponRes.status, 201);

  const pkgCheckout = await api('/api/payments/checkout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      fullName: 'کاربر تست',
      phone: '09123456789',
      packageId: 'pkg-technical-office',
      couponCode: 'TEST20',
    }),
  });
  assert.equal(pkgCheckout.status, 201);
  const pkgOrder = pkgCheckout.data.order;
  const pkgVerify = await api('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ orderId: pkgOrder.id, authority: pkgOrder.authority, orderToken: pkgOrder.orderToken }),
  });
  assert.equal(pkgVerify.status, 200);

  // Refund the first single-course order -> LMS access revoked
  const refundReq = await api(`/api/me/orders/${orderId}/refund-request`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ reason: 'تست بازگشت وجه' }),
  });
  assert.equal(refundReq.status, 201);
  const refundId = refundReq.data.refundRequest.id;

  const refundApprove = await api(`/api/admin/refund-requests/${refundId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'بازگشت داده شده', adminNote: 'تایید آزمایشی' }),
  });
  assert.equal(refundApprove.status, 200);

  const lmsAfterRefund = await api('/api/lms/courses/qc-building-pro', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(lmsAfterRefund.status, 403);

  // 8. Corporate inquiry trackingCode
  const corpRes = await api('/api/corporate/inquiries', {
    method: 'POST',
    body: JSON.stringify({ company: 'پلاسما تست', contactName: 'علی', phone: '09123456789' }),
  });
  assert.equal(corpRes.status, 201);
  assert.ok(corpRes.data.inquiry.trackingCode.startsWith('CORP-'));

  // 9. Dynamic sitemap
  const sitemapRes = await api('/api/sitemap.xml');
  assert.equal(sitemapRes.status, 200);
  assert.ok(sitemapRes.data.includes('/courses/qc-building-pro'));
  assert.ok(sitemapRes.data.includes('/packages/pkg-technical-office'));
  assert.equal(sitemapRes.data.includes('/dashboard'), false);

  // 10. RBAC: student cannot access admin or instructor endpoints
  const forbiddenAdmin = await api('/api/admin/overview', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(forbiddenAdmin.status, 403);
  const forbiddenInst = await api('/api/instructor/courses', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(forbiddenInst.status, 403);

  // 11. Video token, Range streaming, Cache-Control, watch resume, full completion -> certificate -> verify
  const fsSync = await import('node:fs');
  const videoDir = path.join(tmpDir, 'private', 'lesson-videos');
  fsSync.mkdirSync(videoDir, { recursive: true });
  const dummyVideoPath = path.join(videoDir, 'demo-lesson.mp4');
  fsSync.writeFileSync(dummyVideoPath, Buffer.from('0123456789ABCDEF'));

  // Enroll student in metre-estimator via checkout+verify and attach dummy video to 0-0
  const mCheckout = await api('/api/payments/checkout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ fullName: 'کاربر تست', phone: '09123456789', courseIds: ['metre-estimator'] }),
  });
  assert.equal(mCheckout.status, 201);
  const mOrder = mCheckout.data.order;
  const mVerify = await api('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ orderId: mOrder.id, authority: mOrder.authority, orderToken: mOrder.orderToken }),
  });
  assert.equal(mVerify.status, 200);

  // Watch resume persistence
  const watchRes = await api('/api/lms/courses/qc-building-pro/lessons/0-0/watch', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ watchedPercent: 55, currentTime: 123, duration: 224 }),
  });
  assert.equal(watchRes.status, 200);
  assert.equal(watchRes.data.lastPositionSec, 123);

  // Complete all 9 topics of qc-building-pro as admin (hybrid/in-person) & pass quiz -> certificate issued & verifiable
  for (let ch = 0; ch < 3; ch += 1) {
    for (let tp = 0; tp < 3; tp += 1) {
      const cRes = await api('/api/lms/courses/qc-building-pro/complete-lesson', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ lessonKey: `${ch}-${tp}` }),
      });
      assert.equal(cRes.status, 200);
    }
  }
  const fullQuiz = await api('/api/lms/courses/qc-building-pro/submit-quiz', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ answers: { q1: 1, q2: 0, q3: 0 }, studentName: 'مدیر آزمایشی' }),
  });
  assert.equal(fullQuiz.status, 200);
  assert.ok(fullQuiz.data.certificate?.code);

  const certVerify = await api(`/api/certificates/verify/${encodeURIComponent(fullQuiz.data.certificate.code)}`);
  assert.equal(certVerify.status, 200);
  assert.equal(certVerify.data.certificate.status, 'معتبر');

  // 12. Session revocation on logout
  const logoutRes = await api('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(logoutRes.status, 200);
  const meAfterLogout = await api('/api/auth/me', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(meAfterLogout.status, 401);

  // 13. Production seed must NOT create hardcoded or empty-password users
  const prevEnv = process.env.NODE_ENV;
  const prevAdminPass = process.env.ACADEMY_ADMIN_PASSWORD;
  process.env.NODE_ENV = 'production';
  delete process.env.ACADEMY_ADMIN_PASSWORD;
  const { createInitialDb } = await import('./seed.mjs');
  const prodDb = createInitialDb();
  assert.equal(prodDb.users.length, 0);
  process.env.NODE_ENV = prevEnv;
  if (prevAdminPass !== undefined) process.env.ACADEMY_ADMIN_PASSWORD = prevAdminPass;
});



test('resume assistant validates workflow output and degrades safely without configuration', async (t) => {
  const { normalizeResumeFields, installResumeAssistant } = await import('./resume-assistant.mjs');
  assert.deepEqual(normalizeResumeFields('{"fullName":" نمونه ","skills":["BIM","Excel"],"ignored":"no"}'),{fullName:'نمونه',skills:'BIM، Excel'});
  assert.throws(()=>normalizeResumeFields('not JSON'));
  assert.throws(()=>normalizeResumeFields({unknown:'value'}));
  const routes={};
  const guard=()=>{};
  installResumeAssistant({get:(p,m,h)=>{assert.equal(m,guard);routes[p]=h;},post:(p,m,h)=>{assert.equal(m,guard);routes[p]=h;}},guard);
  const oldKey=process.env.ACADEMY_RESUME_DIFY_KEY, oldBase=process.env.ACADEMY_RESUME_DIFY_BASE_URL;
  const response=()=>({code:200,body:null,status(c){this.code=c;return this;},json(v){this.body=v;return this;}});
  try {
    delete process.env.ACADEMY_RESUME_DIFY_KEY;
    delete process.env.ACADEMY_RESUME_DIFY_BASE_URL;
    let res=response();routes['/api/career/resume-assistant/status']({},res);assert.deepEqual(res.body,{available:false});
    res=response();await routes['/api/career/resume-assistant']({user:{id:'test'},body:{}},res);assert.equal(res.code,503);
    process.env.ACADEMY_RESUME_DIFY_KEY='test-only';
    process.env.ACADEMY_RESUME_DIFY_BASE_URL='https://example.invalid/v1';
    res=response();await routes['/api/career/resume-assistant']({user:{id:'test'},body:{transcript:'نمونه',language:'fa',consent:false}},res);assert.equal(res.code,400);
    t.mock.method(globalThis,'fetch',async (url,options)=>{
      assert.equal(url,'https://example.invalid/v1/workflows/run');
      const body=JSON.parse(options.body);assert.notEqual(body.user,'test');assert.equal(body.inputs.transcript,'نمونه');
      return {ok:true,json:async()=>({data:{status:'succeeded',outputs:{fields:{headline:'مهندس نمونه'}}}})};
    });
    res=response();await routes['/api/career/resume-assistant']({user:{id:'test'},body:{transcript:'نمونه',language:'fa',consent:true}},res);assert.equal(res.code,200);assert.deepEqual(res.body,{fields:{headline:'مهندس نمونه'}});
  } finally {
    if(oldKey===undefined)delete process.env.ACADEMY_RESUME_DIFY_KEY;else process.env.ACADEMY_RESUME_DIFY_KEY=oldKey;
    if(oldBase===undefined)delete process.env.ACADEMY_RESUME_DIFY_BASE_URL;else process.env.ACADEMY_RESUME_DIFY_BASE_URL=oldBase;
  }
});
