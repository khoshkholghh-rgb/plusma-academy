import crypto from 'node:crypto';

const IS_PROD = process.env.NODE_ENV === 'production';
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes
const OTP_MAX_ATTEMPTS = 5;

// In-memory store keyed by normalized Iranian mobile (09xxxxxxxxx)
const otpStore = new Map();

export function normalizeIranPhone(raw) {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  let s = String(raw || '').trim();
  s = s.replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)));
  s = s.replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)));
  s = s.replace(/[\s\-().+]/g, '');
  if (s.startsWith('0098')) s = '0' + s.slice(4);
  else if (s.startsWith('98') && s.length === 12) s = '0' + s.slice(2);
  else if (s.startsWith('9') && s.length === 10) s = '0' + s;
  if (!/^09\d{9}$/.test(s)) return null;
  return s;
}

export function getOtpConfig() {
  const provider = (process.env.OTP_PROVIDER || 'mock').toLowerCase();
  const configured =
    provider === 'plusma_gateway'
      ? Boolean(process.env.PLUSMA_OTP_URL)
      : provider === 'kavenegar'
      ? Boolean(process.env.KAVENEGAR_API_KEY && process.env.KAVENEGAR_OTP_TEMPLATE)
      : provider === 'smsir'
      ? Boolean(process.env.SMSIR_API_KEY && process.env.SMSIR_TEMPLATE_ID)
      : provider === 'faraz'
      ? Boolean(process.env.FARAZ_API_KEY && process.env.FARAZ_PATTERN_CODE)
      : provider === 'melipayamak'
      ? Boolean(process.env.MELIPAYAMAK_TOKEN || (process.env.MELIPAYAMAK_USERNAME && process.env.MELIPAYAMAK_PASSWORD))
      : false;

  return {
    provider,
    configured,
    cooldownSec: Math.floor(OTP_COOLDOWN_MS / 1000),
    ttlSec: Math.floor(OTP_TTL_MS / 1000),
  };
}

async function dispatchSms(phone, code) {
  const cfg = getOtpConfig();
  const provider = cfg.provider;

  if (provider === 'plusma_gateway' && process.env.PLUSMA_OTP_URL) {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.PLUSMA_OTP_API_KEY) {
      headers['x-api-key'] = process.env.PLUSMA_OTP_API_KEY;
      headers.Authorization = `Bearer ${process.env.PLUSMA_OTP_API_KEY}`;
    }
    const res = await fetch(process.env.PLUSMA_OTP_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ phone, code, brand: 'plusma-academy' }),
    });
    if (!res.ok) throw new Error('خطا در ارسال پیامک از سرویس مرکزی پلاسما');
    return { delivered: true, provider };
  }

  if (provider === 'kavenegar' && process.env.KAVENEGAR_API_KEY && process.env.KAVENEGAR_OTP_TEMPLATE) {
    const url = `https://api.kavenegar.com/v1/${encodeURIComponent(process.env.KAVENEGAR_API_KEY)}/verify/lookup.json?receptor=${encodeURIComponent(phone)}&token=${encodeURIComponent(code)}&template=${encodeURIComponent(process.env.KAVENEGAR_OTP_TEMPLATE)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok || data?.return?.status !== 200) {
      throw new Error(data?.return?.message || 'خطا در ارسال پیامک کاوه نگار');
    }
    return { delivered: true, provider };
  }

  if (provider === 'smsir' && process.env.SMSIR_API_KEY && process.env.SMSIR_TEMPLATE_ID) {
    const res = await fetch('https://api.sms.ir/v1/send/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.SMSIR_API_KEY,
      },
      body: JSON.stringify({
        mobile: phone,
        templateId: Number(process.env.SMSIR_TEMPLATE_ID),
        parameters: [{ name: 'CODE', value: code }],
      }),
    });
    const data = await res.json();
    if (!res.ok || data?.status !== 1) {
      throw new Error(data?.message || 'خطا در ارسال پیامک SMS.ir');
    }
    return { delivered: true, provider };
  }

  if (provider === 'faraz' && process.env.FARAZ_API_KEY && process.env.FARAZ_PATTERN_CODE) {
    const res = await fetch('https://api2.ippanel.com/api/v1/sms/pattern/normal/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: process.env.FARAZ_API_KEY,
      },
      body: JSON.stringify({
        code: process.env.FARAZ_PATTERN_CODE,
        sender: process.env.FARAZ_SENDER || '+983000505',
        recipient: phone,
        variable: { code },
      }),
    });
    if (!res.ok) throw new Error('خطا در ارسال پیامک فراز');
    return { delivered: true, provider };
  }

  if (provider === 'melipayamak' && process.env.MELIPAYAMAK_TOKEN && process.env.MELIPAYAMAK_BODY_ID) {
    const res = await fetch(`https://console.melipayamak.com/api/send/shared/${encodeURIComponent(process.env.MELIPAYAMAK_TOKEN)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bodyId: Number(process.env.MELIPAYAMAK_BODY_ID),
        to: phone,
        args: [code],
      }),
    });
    if (!res.ok) throw new Error('خطا در ارسال پیامک ملی پیامک');
    return { delivered: true, provider };
  }

  if (IS_PROD && provider !== 'mock') {
    throw new Error('سرویس پیامک OTP در سرور پیکربندی نشده است.');
  }

  // Sandbox/mock fallback (never returns code in production HTTP response)
  return { delivered: false, provider: 'mock', devCode: IS_PROD ? undefined : code };
}

export async function sendOtpCode(rawPhone) {
  const phone = normalizeIranPhone(rawPhone);
  if (!phone) {
    return { ok: false, status: 400, error: 'شماره موبایل معتبر نیست (مثال: 09123456789).' };
  }

  const now = Date.now();
  const existing = otpStore.get(phone);
  if (existing && now - existing.sentAt < OTP_COOLDOWN_MS) {
    const waitSec = Math.ceil((OTP_COOLDOWN_MS - (now - existing.sentAt)) / 1000);
    return { ok: false, status: 429, error: `لطفا ${waitSec} ثانیه دیگر برای ارسال مجدد صبر کنید.` };
  }

  const code = String(crypto.randomInt(100000, 999999));
  const delivery = await dispatchSms(phone, code);

  otpStore.set(phone, {
    code,
    sentAt: now,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
  });

  return {
    ok: true,
    phone,
    provider: delivery.provider,
    expiresInSec: Math.floor(OTP_TTL_MS / 1000),
    devCode: delivery.devCode,
  };
}

export function verifyOtpCode(rawPhone, rawCode) {
  const phone = normalizeIranPhone(rawPhone);
  if (!phone) {
    return { ok: false, status: 400, error: 'شماره موبایل معتبر نیست.' };
  }

  const code = String(rawCode || '').trim();
  const entry = otpStore.get(phone);
  if (!entry) {
    return { ok: false, status: 400, error: 'کد تاییدی برای این شماره ثبت نشده یا منقضی شده است.' };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone);
    return { ok: false, status: 400, error: 'کد تایید منقضی شده است. لطفا کد جدید دریافت کنید.' };
  }

  if (entry.attempts >= OTP_MAX_ATTEMPTS) {
    otpStore.delete(phone);
    return { ok: false, status: 429, error: 'تعداد تلاش ناموفق بیش از حد مجاز بود. لطفا کد جدید دریافت کنید.' };
  }

  const a = Buffer.from(code);
  const b = Buffer.from(entry.code);
  const match = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!match) {
    entry.attempts += 1;
    return { ok: false, status: 401, error: 'کد تایید وارد شده نادرست است.' };
  }

  otpStore.delete(phone);
  return { ok: true, phone };
}
