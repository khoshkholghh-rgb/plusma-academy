import { Award, Calendar, CheckCircle2, Clock, Sparkles, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { apiFetch, getActiveReferralCode } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface MentorCard {
  instructorId: string;
  instructorName: string;
  bio: string;
  expertiseTags: string[];
  sessionPriceToman: number;
  sessionDurationMin: number;
  completedSessionsCount: number;
  availableSlotCount: number;
}

interface MentorSlot {
  id: string;
  startsAt: string;
}

function formatToman(n: number) {
  return n === 0 ? 'رایگان' : `${n.toLocaleString('fa-IR')} تومان`;
}

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function MentorListView() {
  const [mentors, setMentors] = useState<MentorCard[] | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ mentors: MentorCard[] }>('/api/mentors').then((res) => {
      if (active) setMentors(res.mentors || []);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Sparkles className="w-4 h-4" />
          <span>بازار منتورها</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">جلسه مشاوره فردی با مدرسان تایید شده پلاسما آکادمی</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          برای مسیر شغلی یا پروژه خود، یک جلسه خصوصی با یکی از مدرسان تایید شده آکادمی رزرو کنید.
        </p>
      </div>

      {mentors === null ? (
        <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>
      ) : mentors.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-[var(--border)] text-center text-sm text-[var(--muted)] leading-relaxed">
          در حال حاضر هیچ منتوری بازه زمانی باز برای رزرو ثبت نکرده است. مدرسان تایید شده می‌توانند از{' '}
          <Link to="/instructor-portal" className="text-[var(--primary)] font-bold hover:underline">
            پورتال اساتید
          </Link>{' '}
          پروفایل منتورینگ خود را فعال کنند.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mentors.map((m) => (
            <Link
              key={m.instructorId}
              to={`/mentors/${m.instructorId}`}
              className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3 hover:border-[var(--primary)] transition block"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-base">{m.instructorName}</span>
                <span className="px-2 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] font-bold">
                  {m.availableSlotCount} بازه آزاد
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-3">{m.bio}</p>
              {m.expertiseTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.expertiseTags.slice(0, 4).map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[10px]">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border)]">
                <span className="flex items-center gap-1 text-[var(--muted)]">
                  <Clock className="w-3.5 h-3.5" />
                  {m.sessionDurationMin} دقیقه
                </span>
                <span className="font-bold text-[var(--primary)]">{formatToman(m.sessionPriceToman)}</span>
              </div>
              {m.completedSessionsCount > 0 && (
                <div className="flex items-center gap-1 text-[10px] text-[var(--success)] font-bold">
                  <Award className="w-3 h-3" />
                  {m.completedSessionsCount} جلسه برگزار شده واقعی
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function MentorDetailContent({ instructorId }: { instructorId: string }) {
  const [mentor, setMentor] = useState<MentorCard | null>(null);
  const [slots, setSlots] = useState<MentorSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    apiFetch<{ mentor: MentorCard; availableSlots: MentorSlot[] }>(`/api/mentors/${instructorId}`)
      .then((res) => {
        setMentor(res.mentor);
        setSlots(res.availableSlots || []);
      })
      .catch((err) => setMessage({ ok: false, text: err instanceof Error ? err.message : 'خطا در دریافت اطلاعات منتور' }))
      .finally(() => setLoading(false));
  };

  useEffect(load, [instructorId]);

  const handleBook = async (slotId: string) => {
    setBookingSlotId(slotId);
    setMessage(null);
    try {
      const res = await apiFetch<{
        session: { id: string; startsAt: string };
        paymentUrl: string | null;
        isSandbox: boolean;
        order: { id: string; authority: string };
      }>(`/api/mentors/${instructorId}/book`, {
        method: 'POST',
        body: JSON.stringify({ slotId, referralCode: getActiveReferralCode() }),
      });

      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
        return;
      }

      // Built-in sandbox gateway: verify immediately, same as course checkout.
      const verify = await apiFetch<{ verified: boolean; refId?: string }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ orderId: res.order.id, authority: res.order.authority }),
      });
      if (verify.verified) {
        setMessage({ ok: true, text: `جلسه با موفقیت رزرو و پرداخت شد. کد پیگیری: ${verify.refId || ''}` });
        load();
      } else {
        setMessage({ ok: false, text: 'تایید پرداخت انجام نشد.' });
      }
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'خطا در ثبت رزرو' });
    } finally {
      setBookingSlotId(null);
    }
  };

  if (loading) return <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>;
  if (!mentor) return <p className="text-sm text-[var(--error)]">پروفایل منتور یافت نشد.</p>;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-extrabold text-lg">{mentor.instructorName}</h2>
        <p className="text-xs text-[var(--muted)] leading-relaxed mt-1">{mentor.bio}</p>
      </div>
      {mentor.expertiseTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {mentor.expertiseTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[11px]"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] text-xs">
        <span className="flex items-center gap-1 text-[var(--muted)]">
          <Clock className="w-3.5 h-3.5" /> {mentor.sessionDurationMin} دقیقه
        </span>
        <span className="font-bold text-[var(--primary)]">{formatToman(mentor.sessionPriceToman)}</span>
      </div>

      {message && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
            message.ok
              ? 'bg-[var(--success)]/10 border border-[var(--success)]/30'
              : 'bg-[var(--error)]/10 border border-[var(--error)]/30'
          }`}
        >
          {message.ok && <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="space-y-2">
        <div className="font-bold text-sm flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[var(--primary)]" />
          بازه‌های زمانی آزاد
        </div>
        {slots.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">در حال حاضر بازه زمانی آزادی برای این منتور ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {slots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                disabled={bookingSlotId !== null}
                onClick={() => handleBook(slot.id)}
                className="w-full text-right px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] text-xs font-bold transition disabled:opacity-50"
              >
                {bookingSlotId === slot.id ? 'در حال ثبت رزرو...' : `رزرو و پرداخت — ${formatDateTime(slot.startsAt)}`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MentorDetailView({ instructorId }: { instructorId: string }) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <AuthGate
        requiredRoles={['student', 'instructor', 'employer', 'admin']}
        title="ورود برای رزرو جلسه منتورینگ"
        subtitle="برای رزرو و پرداخت جلسه منتورینگ، ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید."
        allowRegister
        defaultRegisterRole="student"
      >
        {() => (
          <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
            <MentorDetailContent instructorId={instructorId} />
          </div>
        )}
      </AuthGate>
    </div>
  );
}

export function MentorsPage() {
  const { instructorId } = useParams();

  usePageMeta({
    title: instructorId ? 'پروفایل منتور | پلاسما آکادمی' : 'بازار منتورها | پلاسما آکادمی',
    description: 'رزرو جلسه مشاوره فردی با مدرسان تایید شده پلاسما آکادمی بر اساس تخصص و بازه زمانی آزاد.',
    path: instructorId ? `/mentors/${instructorId}` : '/mentors',
    noindex: Boolean(instructorId),
  });

  if (instructorId) {
    return <MentorDetailView instructorId={instructorId} />;
  }
  return <MentorListView />;
}
