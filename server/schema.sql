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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
