import crypto from 'node:crypto';
const FIELDS = ['fullName','headline','city','summary','experience','education','skills','projects','targetRole'];
const MAX_CHARS = 10000;
const WINDOW = 60 * 60 * 1000;
const usage = new Map();
let inFlight = 0;
function config() {
  const key = process.env.ACADEMY_RESUME_DIFY_KEY?.trim();
  const base = process.env.ACADEMY_RESUME_DIFY_BASE_URL?.trim();
  if (!key || !base) return null;
  try {
    const u = new URL(base);
    // HTTPS only, except operator-controlled local Dify on loopback.
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(u.hostname))) return null;
    if (u.username || u.password || u.search || u.hash) return null;
    return { key, url: u.href.replace(/\/+$/, '') + '/workflows/run' };
  } catch { return null; }
}
export function normalizeResumeFields(raw) {
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw.trim()); } catch { throw new Error('invalid workflow outputs'); }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('invalid workflow outputs');
  const result = {};
  for (const field of FIELDS) {
    const value = raw[field];
    if (typeof value === 'string') result[field] = value.trim().slice(0, field === 'fullName' || field === 'headline' || field === 'city' || field === 'targetRole' ? 200 : 4000);
    else if (field === 'skills' && Array.isArray(value)) result[field] = value.filter(x => typeof x === 'string').slice(0, 40).join('، ').slice(0, 3000);
  }
  if (!Object.values(result).some(Boolean)) throw new Error('empty workflow outputs');
  return result;
}
export function installResumeAssistant(app, requireAuth) {
  app.get('/api/career/resume-assistant/status', requireAuth, (_req, res) => res.json({ available: Boolean(config()) }));
  app.post('/api/career/resume-assistant', requireAuth, async (req, res) => {
    const settings = config();
    if (!settings) return res.status(503).json({error:'موتور هوش مصنوعی رزومه هنوز تنظیم نشده است.'});
    const {transcript, language, consent} = req.body || {};
    if (consent !== true || typeof transcript !== 'string' || !transcript.trim() || transcript.length > MAX_CHARS || !['fa','en'].includes(language)) return res.status(400).json({error:'متن، زبان یا رضایت ارسال معتبر نیست (حداکثر ۱۰ هزار نویسه).'});
    const now = Date.now();
    for (const [k,v] of usage) if (now-v.at >= WINDOW) usage.delete(k);
    const id = String(req.user.id);
    const record = usage.get(id) || {at:now,count:0};
    if (record.count >= 5 || inFlight >= 5 || usage.size >= 10000) return res.status(429).json({error:'ظرفیت تحلیل صوتی محدود است؛ بعداً دوباره تلاش کنید.'});
    record.count++; usage.set(id,record); inFlight++;
    try {
      const anonymous = crypto.createHmac('sha256', settings.key).update(id).digest('hex');
      const response = await fetch(settings.url,{
        method:'POST',redirect:'error',headers:{Authorization:'Bearer '+settings.key,'Content-Type':'application/json'},
        body:JSON.stringify({inputs:{transcript:transcript.trim(),language},response_mode:'blocking',user:anonymous}),
        signal:AbortSignal.timeout(45000),
      });
      if (!response.ok) throw new Error('workflow rejected');
      const data = await response.json();
      if (data?.data?.status !== 'succeeded') throw new Error('workflow not completed');
      const fields = normalizeResumeFields(data.data.outputs?.fields);
      res.json({fields});
    } catch { res.status(502).json({error:'تحلیل هوش مصنوعی در دسترس نیست؛ مصاحبه مرحله‌ای و ورود دستی همچنان فعال‌اند.'}); }
    finally { inFlight--; }
  });
}
