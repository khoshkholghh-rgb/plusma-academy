-- Plusma Academy V2 PostgreSQL Schema
-- Covers: Users & Roles, LMS (Courses/Chapters/Lessons/Assessments/Certificates),
-- Career & ATS (Jobs/Applications/TalentRequests/Resumes), Financial (Orders), and Audit Logs.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'student',
  password_hash TEXT NOT NULL,
  -- Phase 6: Corporate Academy. org_id is set only when the user actually
  -- joins with a real invite code typed by an employer account.
  org_id TEXT REFERENCES users(id),
  org_invite_code TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS org_id TEXT REFERENCES users(id);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS org_invite_code TEXT UNIQUE;

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  dept TEXT NOT NULL,
  dept_label TEXT NOT NULL,
  delivery_type TEXT NOT NULL,
  duration TEXT NOT NULL,
  price_num BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enrollments (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  progress_pct INT NOT NULL DEFAULT 0,
  completed_lessons JSONB NOT NULL DEFAULT '[]'::jsonb,
  quiz_score INT,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  code TEXT PRIMARY KEY,
  user_id TEXT,
  student_name TEXT NOT NULL,
  course_id TEXT,
  course_title TEXT NOT NULL,
  hours TEXT NOT NULL,
  issue_date TEXT NOT NULL,
  grade TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'معتبر',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  city TEXT NOT NULL,
  collaboration_type TEXT NOT NULL,
  level TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_applications (
  id TEXT PRIMARY KEY,
  tracking_code TEXT UNIQUE NOT NULL,
  job_id TEXT NOT NULL,
  job_title TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  summary TEXT,
  stage TEXT NOT NULL DEFAULT 'دریافت رزومه',
  recruiter_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS talent_requests (
  id TEXT PRIMARY KEY,
  tracking_code TEXT UNIQUE NOT NULL,
  organization TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  job_title TEXT NOT NULL,
  headcount INT NOT NULL DEFAULT 1,
  city TEXT NOT NULL,
  skills TEXT,
  visibility TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'بررسی کارشناس پلاسما',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  order_token TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  course_ids JSONB NOT NULL,
  total_amount BIGINT NOT NULL,
  provider TEXT NOT NULL,
  authority TEXT,
  ref_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS package_id TEXT;
-- Phase 17: order domain. items is the real line-item breakdown (the
-- order itself is the invoice, stamped once with invoice_number on payment).
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS invoice_number TEXT UNIQUE;
-- Phase 18: which instructor's referral link (if any) led to this order.
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS referral_code TEXT;

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  actor_id TEXT,
  action TEXT NOT NULL,
  target TEXT,
  meta JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_applications_job ON job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);

-- ============================================================
-- Phase 1 Foundation (Plusma Skill Graph + Professional Profile)
-- Additive only: no existing table/column is modified or removed.
-- Chain: Job(career_roles) -> Competency -> Skill -> Course
-- ============================================================

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competencies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  dept TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  skill_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_roles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  dept TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  competency_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_job_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Phase 2: skillId -> required level (1-10) for this role, used by Skill Gap Analysis.
  required_levels JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Migration for any Postgres database created before Phase 2 (table already existed).
ALTER TABLE IF EXISTS career_roles ADD COLUMN IF NOT EXISTS required_levels JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Maps an existing course to the skills it builds. Kept separate from
-- the `courses` table so the current Course payload/shape never changes.
CREATE TABLE IF NOT EXISTS course_skills (
  course_id TEXT NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  PRIMARY KEY (course_id, skill_id)
);

-- One professional profile per user. username is the public /p/:username slug.
CREATE TABLE IF NOT EXISTS professional_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  headline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  employment_status TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  links JSONB NOT NULL DEFAULT '{}'::jsonb,
  visibility JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Phase 3: user-submitted real evidence items (Plusma Lab portfolio). Each item:
  -- { id, title, description, link, courseId, createdAt }. No generated/fake entries.
  portfolio_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE IF EXISTS professional_profiles ADD COLUMN IF NOT EXISTS portfolio_items JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Assessment Center (Phase 8): real standalone skill assessments, independent
-- of any course, whose passed results feed the same evidence-based Skill
-- Graph as course completion (see getDerivedSkills in server.mjs).
CREATE TABLE IF NOT EXISTS assessments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  dept TEXT NOT NULL,
  duration_min INT NOT NULL DEFAULT 15,
  skill_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_results (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  score INT NOT NULL,
  total INT NOT NULL,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, assessment_id)
);

CREATE INDEX IF NOT EXISTS idx_course_skills_course ON course_skills(course_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_user ON assessment_results(user_id);

-- Phase 5: per-course community Q&A. Reputation is never stored --
-- it's always derived on read from helpfulBy counts across answers,
-- so it can never drift from the real underlying marks.
CREATE TABLE IF NOT EXISTS course_questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_course_questions_course ON course_questions(course_id);

-- Phase 6: course assignments made by an employer to a real team member.
CREATE TABLE IF NOT EXISTS course_assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  assigned_by TEXT NOT NULL REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_course_assignments_user ON course_assignments(user_id);

-- Phase 15: Mentor Marketplace. A mentor profile can only belong to a real,
-- already-approved instructor account (no separate mentor role). Starts
-- empty; a row exists only once a real instructor opts in or a real
-- student books and pays for a real slot.
CREATE TABLE IF NOT EXISTS mentor_profiles (
  id TEXT PRIMARY KEY,
  instructor_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  instructor_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  expertise_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  session_price_toman BIGINT NOT NULL DEFAULT 0,
  session_duration_min INT NOT NULL DEFAULT 45,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  availability_slots JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS mentor_sessions (
  id TEXT PRIMARY KEY,
  mentor_id TEXT NOT NULL REFERENCES users(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  slot_id TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  duration_min INT NOT NULL,
  price_toman BIGINT NOT NULL,
  order_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending_payment',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_mentor_sessions_mentor ON mentor_sessions(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_sessions_student ON mentor_sessions(student_id);

-- Phase 16: Package Engine. A package bundles existing real courses at a
-- combined price, reviewed through the same instructor-submit/admin-approve
-- flow as a single course. Starts empty; no seeded bundles.
CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'bundle',
  description TEXT NOT NULL DEFAULT '',
  cover_img TEXT NOT NULL DEFAULT '',
  course_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_num BIGINT NOT NULL DEFAULT 0,
  owner_id TEXT NOT NULL REFERENCES users(id),
  instructor_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  sales_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Entitlement Engine: additive, append-only audit log of every grant of
-- course access and why it happened (direct purchase, package, corporate
-- seat, admin grant, gift). Never the source of truth for access itself
-- (db.enrollments / the enrollments table stays that) -- this exists purely
-- so a grant can always be traced to a real source.
CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  source TEXT NOT NULL,
  source_ref TEXT,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements(user_id);
CREATE INDEX IF NOT EXISTS idx_packages_status ON packages(status);

-- Phase 17: entitlements now also cover non-course product types (so far
-- just mentor sessions) via type/ref_id, and a revocation is logged
-- in-place (revoked_at/revoked_by) rather than deleted, so a refund never
-- erases the original grant's history. course_id stays for the existing
-- course-grant rows; new rows use type/ref_id instead.
ALTER TABLE IF EXISTS entitlements ALTER COLUMN course_id DROP NOT NULL;
ALTER TABLE IF EXISTS entitlements ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'course';
ALTER TABLE IF EXISTS entitlements ADD COLUMN IF NOT EXISTS ref_id TEXT;
ALTER TABLE IF EXISTS entitlements ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;
ALTER TABLE IF EXISTS entitlements ADD COLUMN IF NOT EXISTS revoked_by TEXT;

-- Phase 17: refund requests. Recorded and admin-reviewed only -- no
-- payment gateway here exposes a real refund API, so "بازگشت داده شده"
-- means an admin processed the money manually (bank transfer) and this
-- system revoked the access; it never claims an automatic gateway refund.
CREATE TABLE IF NOT EXISTS refund_requests (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  amount_toman BIGINT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'در انتظار بررسی',
  admin_note TEXT DEFAULT '',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ,
  decided_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_refund_requests_order ON refund_requests(order_id);

-- Phase 18: Instructor Revenue Network. Append-only ledger of real earnings
-- from real sales and real referral commissions. settled/settled_at/
-- settled_by record that an admin processed a payout manually (bank
-- transfer outside this system) -- there is no payout API.
CREATE TABLE IF NOT EXISTS instructor_earnings (
  id TEXT PRIMARY KEY,
  instructor_id TEXT NOT NULL REFERENCES users(id),
  order_id TEXT NOT NULL REFERENCES orders(id),
  item_type TEXT NOT NULL,
  item_ref_id TEXT,
  item_title TEXT,
  gross_amount_toman BIGINT NOT NULL,
  share_percent NUMERIC NOT NULL,
  instructor_amount_toman BIGINT NOT NULL,
  platform_amount_toman BIGINT NOT NULL,
  source TEXT NOT NULL DEFAULT 'sale',
  settled BOOLEAN NOT NULL DEFAULT FALSE,
  settled_at TIMESTAMPTZ,
  settled_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_instructor_earnings_instructor ON instructor_earnings(instructor_id);

-- Phase 20: Plusma Lab. Real scenario exercises created by a course's own
-- instructor, and real student submissions for them. skill_level on a
-- submission is only ever set by a human instructor review -- never
-- auto-computed -- which is what lets it feed the Skill Graph as evidence.
CREATE TABLE IF NOT EXISTS lab_exercises (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  skill_ids TEXT[] NOT NULL DEFAULT '{}',
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_lab_exercises_course ON lab_exercises(course_id);

CREATE TABLE IF NOT EXISTS lab_submissions (
  id TEXT PRIMARY KEY,
  exercise_id TEXT NOT NULL REFERENCES lab_exercises(id),
  course_id TEXT NOT NULL REFERENCES courses(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  text_answer TEXT NOT NULL,
  file_id TEXT,
  file_original_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  instructor_feedback TEXT,
  skill_level NUMERIC,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_exercise ON lab_submissions(exercise_id);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_user ON lab_submissions(user_id);

-- Phase 21: Notifications Engine (documented only, see note at top of file --
-- never queried directly; all real reads/writes go through db.json).
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- Phase 23: Account Center + Device Management.
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  device_label TEXT,
  user_agent TEXT,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- Phase 24: Knowledge Hub / Resource Library.
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  course_id TEXT REFERENCES courses(id),
  file_original_name TEXT,
  file_stored_name TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_by_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resources_course ON resources(course_id);
