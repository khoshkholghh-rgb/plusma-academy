import crypto from 'node:crypto';

const IS_PROD = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.ACADEMY_JWT_SECRET || (IS_PROD ? '' : 'plusma-academy-dev-only-secret');
if (IS_PROD && !JWT_SECRET) {
  throw new Error('ACADEMY_JWT_SECRET is required in production');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, original] = String(stored || '').split(':');
  if (!salt || !original) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(original, 'hex'));
}

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function signToken(payload, expiresInSec = 60 * 60 * 24 * 7) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + expiresInSec,
    })
  );
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

// Phase 23: Account Center + Device Management. The JWT itself stays
// stateless (signature + expiry alone still decide "is this token well
// formed"), but a login-issued token also carries a real session id
// (`jti`) in its payload. This single injected check is how a session a
// person revokes from "مدیریت دستگاه‌ها" actually stops working on its
// very next request, without touching requireAuth/requireRole or any of
// their ~100 call sites across server.mjs. A token with no `jti` (every
// special-purpose token this app issues -- lesson-video streaming,
// lab-submission links, etc.) is untouched by this check.
let sessionValidator = null;
export function setSessionValidator(fn) {
  sessionValidator = fn;
}

export function verifyToken(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (payload.jti && sessionValidator && !sessionValidator(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractAuthUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return verifyToken(auth.slice(7).trim());
}

export function requireAuth(req, res, next) {
  const user = extractAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'احراز هویت الزامی است. لطفا وارد حساب کاربری شوید.' });
  }
  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    const user = extractAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: 'احراز هویت الزامی است.' });
    }
    if (!roles.includes(user.role)) {
      return res.status(403).json({ error: 'شما مجوز دسترسی به این بخش را ندارید.' });
    }
    req.user = user;
    next();
  };
}
