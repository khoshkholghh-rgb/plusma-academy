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
    parsed.talentPool = parsed.talentPool || [
      {
        code: 'TAL-101',
        headline: 'کارشناس کنترل پروژه و دفتر فنی',
        city: 'اصفهان',
        experience: '۴ سال',
        skills: ['WBS', 'کنترل هزینه', 'Excel پیشرفته', 'متره'],
        certified: true,
        availability: 'آماده همکاری تمام وقت',
      },
      {
        code: 'TAL-102',
        headline: 'حسابدار پیمانکاری و امور مالیاتی',
        city: 'تهران',
        experience: '۵ سال',
        skills: ['سامانه مودیان', 'بیمه ماده ۳۸', 'صورت وضعیت', 'مالیات'],
        certified: true,
        availability: 'تمام وقت / ترکیبی',
      },
      {
        code: 'TAL-103',
        headline: 'مهندس کنترل کیفیت (QC) ساختمان',
        city: 'اصفهان',
        experience: '۳ سال',
        skills: ['کنترل کیفیت بتن', 'برنامه بازرسی ITP', 'مدیریت NCR'],
        certified: true,
        availability: 'آماده همکاری پروژه ای و تمام وقت',
      },
    ];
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
