import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { createInitialDb } from './seed.mjs';

export function createDatabaseAdapter(dataDir) {
  const dbFile = path.join(dataDir, 'db.json');
  const databaseUrl = process.env.DATABASE_URL || '';
  let pgPool = null;

  if (databaseUrl) {
    pgPool = new pg.Pool({ connectionString: databaseUrl });
  }

  function loadJson() {
    if (!fs.existsSync(dbFile)) {
      const initial = createInitialDb();
      fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const parsed = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    const seed = createInitialDb();
    parsed.jobs = parsed.jobs || seed.jobs;
    parsed.jobApplications = parsed.jobApplications || [];
    parsed.talentRequests = parsed.talentRequests || [];
    parsed.generalRequests = parsed.generalRequests || [];
    parsed.completedLessons = parsed.completedLessons || {};
    parsed.quizResults = parsed.quizResults || {};
    // Phase 1 Skill Graph collections: backfill for any db.json created before this phase.
    parsed.skills = parsed.skills || seed.skills;
    parsed.competencies = parsed.competencies || seed.competencies;
    parsed.careerRoles = parsed.careerRoles || seed.careerRoles;
    // Phase 2: backfill requiredLevels on career roles created before this phase existed
    // (merge per-role, since the array itself already existed from Phase 1).
    const seedRolesById = Object.fromEntries(seed.careerRoles.map((r) => [r.id, r]));
    parsed.careerRoles = parsed.careerRoles.map((role) =>
      role.requiredLevels ? role : { ...role, requiredLevels: seedRolesById[role.id]?.requiredLevels || {} }
    );
    parsed.courseSkills = parsed.courseSkills || seed.courseSkills;
    parsed.professionalProfiles = parsed.professionalProfiles || {};
    // Phase 8: Assessment Center -- backfill real assessment definitions for
    // any db.json created before this phase; never overwrite real results.
    parsed.assessments = parsed.assessments?.length ? parsed.assessments : seed.assessments;
    parsed.assessmentResults =
      !parsed.assessmentResults || Array.isArray(parsed.assessmentResults) ? {} : parsed.assessmentResults;
    // Phase 5: per-course community Q&A (no fake/seeded questions).
    parsed.courseQuestions = parsed.courseQuestions || [];
    // Phase 6: Corporate Academy -- userId -> [{courseId, assignedBy, assignedAt}].
    parsed.courseAssignments = parsed.courseAssignments || {};
    // Phase 15: Mentor Marketplace -- backfill for any db.json created
    // before this phase.
    parsed.mentorProfiles = parsed.mentorProfiles || [];
    parsed.mentorSessions = parsed.mentorSessions || [];

    // Phase 16 & Phase B: Package Engine -- backfill the 4 initial real
    // packages if missing, and ensure version & policies exist on every package.
    const existingPackages = Array.isArray(parsed.packages) ? parsed.packages : [];
    const existingPkgIds = new Set(existingPackages.map((p) => p.id));
    const missingSeedPackages = (seed.packages || []).filter((p) => !existingPkgIds.has(p.id));
    const seedPkgById = Object.fromEntries((seed.packages || []).map((p) => [p.id, p]));
    parsed.packages = [...existingPackages, ...missingSeedPackages].map((p) => ({
      ...p,
      version: p.version || seedPkgById[p.id]?.version || '1.0.0',
      policies: p.policies || seedPkgById[p.id]?.policies || {
        access: 'دسترسی کامل به دوره‌های بسته پس از تکمیل خرید',
        support: 'پشتیبانی آموزشی در پنل پرسش و پاسخ دوره‌ها',
        updates: 'دریافت رایگان بروزرسانی‌های سرفصل دوره',
        refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
      },
    }));
    parsed.entitlements = parsed.entitlements || [];

    // A14/A09: Backfill distinct thematic course covers & default version for core courses
    const LEGACY_COVERS = new Set(['/img/dept-engineering.jpg', '/img/dept-finance.jpg', '/img/dept-general.jpg']);
    const seedCoursesById = Object.fromEntries((seed.courses || []).map((c) => [c.id, c]));
    if (Array.isArray(parsed.courses)) {
      parsed.courses = parsed.courses.map((c) => {
        const sc = seedCoursesById[c.id];
        if (!sc) return c;
        const upgradedCover = LEGACY_COVERS.has(c.bannerImg) ? sc.bannerImg : c.bannerImg;
        return {
          ...c,
          bannerImg: upgradedCover || sc.bannerImg,
          version: c.version || '1.0.0',
          updatePolicy: c.updatePolicy || 'free_updates',
        };
      });
    }

    // Phase A & B: Audit logs, video watch progress, and PII-free analytics.
    parsed.auditLogs = parsed.auditLogs || [];
    parsed.lessonWatchProgress = parsed.lessonWatchProgress || {};
    parsed.analyticsEvents = parsed.analyticsEvents || [];

    // Phase 17: Order domain / refund requests -- backfill.
    parsed.refundRequests = parsed.refundRequests || [];

    // Phase 18: Instructor Revenue Network -- backfill.
    parsed.instructorEarnings = parsed.instructorEarnings || [];
    parsed.siteSettings = parsed.siteSettings || {};
    if (parsed.siteSettings.defaultInstructorSharePercent === undefined) {
      parsed.siteSettings.defaultInstructorSharePercent = seed.siteSettings.defaultInstructorSharePercent;
    }
    if (parsed.siteSettings.referralCommissionPercent === undefined) {
      parsed.siteSettings.referralCommissionPercent = seed.siteSettings.referralCommissionPercent;
    }

    // Phase 20: Plusma Lab -- backfill.
    parsed.labExercises = parsed.labExercises || [];
    parsed.labSubmissions = parsed.labSubmissions || [];

    // Phase 21: Notifications Engine -- backfill.
    parsed.notifications = parsed.notifications || [];

    // Phase 22: Content Approval Workflow -- backfill for courses created
    // before this field existed. A course already published was approved
    // by definition (there was no other way to publish it); anything else
    // starts as an untouched draft, never as a fake 'submitted' entry.
    parsed.courses = (parsed.courses || []).map((c) =>
      c.reviewStatus
        ? c
        : { ...c, reviewStatus: c.status === 'published' ? 'approved' : 'draft', reviewHistory: c.reviewHistory || [] }
    );

    // Phase 23: Account Center + Device Management -- backfill. Existing
    // bearer tokens issued before this phase have no `jti`, so they are
    // simply never subject to the session-revocation check (see
    // setSessionValidator in auth.mjs) -- they keep working until they
    // naturally expire, nothing breaks for an already-logged-in user.
    parsed.sessions = parsed.sessions || [];

    // Phase 24: Knowledge Hub / Resource Library -- backfill.
    parsed.resources = parsed.resources || [];

    // Phase 9: the talent pool used to be a hardcoded list of 3 fake
    // candidates shown to real employers. It is now always computed live
    // from real opted-in users with real evidence (see
    // /api/employers/talent-pool in server.mjs) -- drop any leftover fake
    // data from an older db.json so it can never reappear.
    delete parsed.talentPool;
    return parsed;
  }

  function saveJson(db) {
    const tmp = `${dbFile}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, dbFile);
  }

  async function initPgSchema() {
    if (!pgPool) return false;
    const schemaPath = path.resolve('./schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await pgPool.query(sql);
    }
    return true;
  }

  return {
    mode: pgPool ? 'postgresql' : 'json-file',
    pgPool,
    loadJson,
    saveJson,
    initPgSchema,
  };
}
