import { ArrowLeft, Award, BookOpen, Briefcase, Building2, CheckCircle2, Compass, FileText, Layers, Lightbulb, ShoppingBag, Sparkles, TrendingUp, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AccountSecurityPanel } from '../components/AccountSecurityPanel';
import { AuthGate } from '../components/AuthGate';
import { Tilt3DCard } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface CareerRoleMatch {
  id: string;
  title: string;
  summary: string;
  matchPct: number | null;
}

interface AssignedCourse {
  courseId: string;
  title: string;
  assignedAt: string;
}

interface RecommendedCourse {
  courseId: string;
  title: string;
  reason: string;
}

interface MyJobApplication {
  id: string;
  trackingCode: string;
  jobId: string;
  jobTitle: string;
  stage: string;
  status: string;
  createdAt: string;
}

interface MyMentorSession {
  id: string;
  mentorName: string;
  startsAt: string;
  durationMin: number;
  status: 'pending_payment' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

const MENTOR_SESSION_STATUS_LABEL: Record<MyMentorSession['status'], string> = {
  pending_payment: 'در انتظار پرداخت',
  confirmed: 'تایید شده',
  completed: 'برگزار شده',
  cancelled: 'لغو شده',
};

// Phase 17: a user's own orders ARE their invoices -- no separate record.
interface MyOrder {
  id: string;
  invoiceNumber: string | null;
  items: { type: string; title: string; unitPriceToman: number; qty: number }[];
  totalAmount: number;
  status: string;
  createdAt: string;
  paidAt: string | null;
  refundEligible: boolean;
  refundRequest: { id: string; status: string } | null;
}

interface MyPackage {
  id: string;
  title: string;
  type: string;
  courses: { id: string; title: string; progress: number }[];
  avgProgress: number;
}

const STUDENT_BENEFITS = [
  {
    icon: BookOpen,
    title: 'دسترسی همیشگی به دوره‌ها و تمرین‌ها',
    desc: 'تماشای ویدئوها، دانلود چک‌لیست‌های واقعی کارگاه و پیگیری درصد پیشرفت در هر دوره.',
  },
  {
    icon: TrendingUp,
    title: 'تحلیل شکاف مهارتی (Skill Gap)',
    desc: 'مقایسه خودکار مهارت‌های رزومه شما با نیاز واقعی فرصت‌های شغلی و پیشنهاد دوره مکمل.',
  },
  {
    icon: Award,
    title: 'گواهینامه معتبر قابل استعلام',
    desc: 'دریافت گواهی پایان دوره با کد رهگیری رسمی پلاسما آکادمی برای ارائه به کارفرمایان.',
  },
  {
    icon: Briefcase,
    title: 'اتصال مستقیم به فرصت‌های شغلی',
    desc: 'ساخت رزومه استاندارد پلاسما و ارسال مستقیم درخواست برای پروژه‌ها و شرکت‌های همکار.',
  },
] as const;

export function DashboardPage() {
  const {
    courses,
    enrolledIds,
    lessonProgress,
    cartCourses,
    setCartOpen,
    resumeData,
    myApplications,
    jobs,
    certificates,
    user,
    verifyGatewayCallback,
    markCoursesEnrolled,
  } = useAcademy();
  const [searchParams, setSearchParams] = useSearchParams();
  const [paymentBanner, setPaymentBanner] = useState<{ ok: boolean; message: string } | null>(null);
  const [myJobApplications, setMyJobApplications] = useState<MyJobApplication[]>([]);
  const [myMentorSessions, setMyMentorSessions] = useState<MyMentorSession[]>([]);
  const [myPackages, setMyPackages] = useState<MyPackage[]>([]);
  const [myOrders, setMyOrders] = useState<MyOrder[]>([]);
  const [refundReasonDraft, setRefundReasonDraft] = useState<Record<string, string>>({});
  const [refundBusyOrderId, setRefundBusyOrderId] = useState('');

  const loadMyOrders = () => {
    apiFetch<{ orders: MyOrder[] }>('/api/me/orders').then((res) => {
      setMyOrders(res.orders || []);
    });
  };

  const handleRequestRefund = async (orderId: string) => {
    const reason = (refundReasonDraft[orderId] || '').trim();
    if (!reason) return;
    setRefundBusyOrderId(orderId);
    try {
      await apiFetch(`/api/me/orders/${orderId}/refund-request`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      loadMyOrders();
    } catch {
      // surfaced inline via the disabled/enabled state of the form itself
    } finally {
      setRefundBusyOrderId('');
    }
  };

  const loadMentorSessions = () => {
    apiFetch<{ sessions: MyMentorSession[] }>('/api/me/mentor-sessions').then((res) => {
      setMyMentorSessions(res.sessions || []);
    });
  };

  const loadMyPackages = () => {
    apiFetch<{ packages: MyPackage[] }>('/api/me/packages').then((res) => {
      setMyPackages(res.packages || []);
    });
  };

  // Phase 14: real, server-side application status (replaces the old
  // localStorage-only tracking, which could never reflect a stage change an
  // employer made after the user applied).
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ applications: MyJobApplication[] }>('/api/me/applications').then((res) => {
      if (active) setMyJobApplications(res.applications || []);
    });
    return () => {
      active = false;
    };
  }, [user]);

  // Phase 15: real mentor-marketplace bookings.
  useEffect(() => {
    if (!user) return;
    loadMentorSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Phase 16: real package purchases.
  useEffect(() => {
    if (!user) return;
    loadMyPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Phase 17: real orders/invoices.
  useEffect(() => {
    if (!user) return;
    loadMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const orderId = searchParams.get('orderId');
    const authority = searchParams.get('Authority') || searchParams.get('trackId') || '';
    const status = searchParams.get('Status');
    const kind = searchParams.get('kind');
    if (!orderId) return;

    let active = true;

    // A mentor-session order is tagged with kind=mentor-session on the
    // gateway return URL (see payment.mjs returnPath) so it never runs the
    // course-enrollment logic in verifyGatewayCallback below.
    if (kind === 'mentor-session') {
      apiFetch<{ verified: boolean; refId?: string }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ orderId, authority }),
      })
        .then((res) => {
          if (!active) return;
          setPaymentBanner({
            ok: res.verified,
            message: res.verified
              ? `جلسه منتورینگ با موفقیت پرداخت و رزرو شد. کد پیگیری: ${res.refId || ''}`
              : 'تایید پرداخت جلسه منتورینگ انجام نشد.',
          });
          setSearchParams({}, { replace: true });
          if (res.verified) {
            loadMentorSessions();
            loadMyOrders();
          }
        })
        .catch((err) => {
          if (!active) return;
          setPaymentBanner({ ok: false, message: err instanceof Error ? err.message : 'خطا در تایید پرداخت' });
          setSearchParams({}, { replace: true });
        });
      return () => {
        active = false;
      };
    }

    // A package order is tagged with kind=package on the gateway return URL
    // (see payment.mjs returnPath) so it never runs the cart-coupled
    // verifyGatewayCallback logic below, which would look at the current
    // cart instead of the package's actual courses.
    if (kind === 'package') {
      apiFetch<{ verified: boolean; refId?: string; order: { courseIds?: string[] } }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ orderId, authority }),
      })
        .then((res) => {
          if (!active) return;
          if (res.verified && res.order?.courseIds) {
            markCoursesEnrolled(res.order.courseIds);
          }
          setPaymentBanner({
            ok: res.verified,
            message: res.verified ? `خرید بسته با موفقیت پرداخت شد. کد پیگیری: ${res.refId || ''}` : 'تایید پرداخت بسته انجام نشد.',
          });
          setSearchParams({}, { replace: true });
          if (res.verified) {
            loadMyPackages();
            loadMyOrders();
          }
        })
        .catch((err) => {
          if (!active) return;
          setPaymentBanner({ ok: false, message: err instanceof Error ? err.message : 'خطا در تایید پرداخت' });
          setSearchParams({}, { replace: true });
        });
      return () => {
        active = false;
      };
    }

    verifyGatewayCallback(orderId, authority, status).then((res) => {
      if (!active) return;
      setPaymentBanner({ ok: res.ok, message: res.message });
      setSearchParams({}, { replace: true });
      if (res.ok) loadMyOrders();
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams, verifyGatewayCallback]);

  const [topCareerRole, setTopCareerRole] = useState<CareerRoleMatch | null>(null);
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ roles: CareerRoleMatch[] }>('/api/career/explore').then((res) => {
      if (active && res.roles[0]) setTopCareerRole(res.roles[0]);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const [recommendedCourses, setRecommendedCourses] = useState<RecommendedCourse[]>([]);
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ items: RecommendedCourse[] }>('/api/recommendations/courses').then((res) => {
      if (active) setRecommendedCourses(res.items);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const [assignedCourses, setAssignedCourses] = useState<AssignedCourse[]>([]);
  const [orgCode, setOrgCode] = useState('');
  const [orgJoinMsg, setOrgJoinMsg] = useState('');
  const [orgJoining, setOrgJoining] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ assignedCourses: AssignedCourse[] }>('/api/profile/me').then((res) => {
      if (active) setAssignedCourses(res.assignedCourses || []);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const handleJoinOrg = async () => {
    if (!orgCode.trim()) return;
    setOrgJoining(true);
    setOrgJoinMsg('');
    try {
      const res = await apiFetch<{ orgName: string }>('/api/corporate/join', {
        method: 'POST',
        body: JSON.stringify({ code: orgCode.trim() }),
      });
      setOrgJoinMsg(`با موفقیت به سازمان «${res.orgName}» پیوستید.`);
      setOrgCode('');
    } catch (err) {
      setOrgJoinMsg(err instanceof Error ? err.message : 'پیوستن به سازمان ناموفق بود.');
    } finally {
      setOrgJoining(false);
    }
  };

  usePageMeta({
    title: 'داشبورد کارآموز و کارجو | پلاسما آکادمی',
    description: 'پیگیری دوره ها، پیشرفت واقعی، وضعیت رزومه و درخواست های شغلی.',
    path: '/dashboard',
    noindex: true,
  });

  const enrolledCourses = courses.filter((c) => enrolledIds.includes(c.id));

  // Skill gap calculation against first active job
  const targetJob = jobs[0];
  const userSkillSet = new Set(resumeData.skills.map((s) => s.toLowerCase()));
  const missingSkills = targetJob
    ? targetJob.requiredSkills.filter(
        (req) => !Array.from(userSkillSet).some((u) => req.toLowerCase().includes(u) || u.includes(req.toLowerCase()))
      )
    : [];

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {paymentBanner && (
          <div
            className={`max-w-md mx-auto p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
              paymentBanner.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
            }`}
          >
            <span>{paymentBanner.message}</span>
            <button type="button" onClick={() => setPaymentBanner(null)} className="underline shrink-0">
              بستن
            </button>
          </div>
        )}

        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
            <Sparkles className="w-4 h-4" />
            <span>پنل یکپارچه یادگیری و اشتغال</span>
          </span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">پورتال کارآموز و کارجو پلاسما آکادمی</h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            تمام دوره‌ها، پیشرفت یادگیری، گواهینامه‌های معتبر و فرصت‌های شغلی مرتبط با مهارت‌های خود را در یک داشبورد هوشمند دنبال کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STUDENT_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <Tilt3DCard key={item.title}>
                  <div className="h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="font-extrabold text-base">{item.title}</h2>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{item.desc}</p>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <AuthGate
              requiredRoles={['student', 'instructor', 'employer', 'admin']}
              title="ورود و ثبت نام کارآموز / کارجو"
              subtitle="برای دسترسی به دوره‌های من، گواهینامه و پیگیری درخواست‌های شغلی وارد شوید."
              allowRegister
              defaultRegisterRole="student"
            >
              {() => null}
            </AuthGate>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {paymentBanner && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
            paymentBanner.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{paymentBanner.message}</span>
          <button type="button" onClick={() => setPaymentBanner(null)} className="underline shrink-0">
            بستن
          </button>
        </div>
      )}
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--gold)]">داشبورد یکپارچه یادگیری و مسیر شغلی</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">
            {user ? `خوش آمدید، ${user.name}` : 'پنل کارآموز و کارجو'}
          </h1>
          <p className="text-sm text-slate-300">پیگیری پیشرفت واقعی دوره ها، رزومه حرفه ای، تحلیل شکاف مهارتی و درخواست های شغلی.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/copilot" className="px-4 py-2.5 rounded-xl bg-[var(--gold)] text-[var(--navy)] text-xs font-bold">
            دستیار مسیر شغلی
          </Link>
          <Link to="/courses" className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
            کاتالوگ دوره ها
          </Link>
          <Link to="/career/resume" className="px-4 py-2.5 rounded-xl border border-[var(--gold)]/60 text-[var(--gold)] text-xs font-bold">
            ویرایش رزومه
          </Link>
          <Link to="/profile" className="px-4 py-2.5 rounded-xl border border-white/30 text-white text-xs font-bold">
            پروفایل حرفه ای من
          </Link>
        </div>
      </div>

      {/* Enrolled Courses (from real context, no static COURSES import, no artificial +20% button) */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-xl flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary)]" />
          <span>دوره های من ({enrolledCourses.length})</span>
        </h2>

        {enrolledCourses.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--muted)]">
            هنوز در دوره ای ثبت نام نکرده اید. از کاتالوگ دوره ها، دوره متناسب با مسیر خود را انتخاب کنید.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enrolledCourses.map((course) => {
              const pct = lessonProgress[course.id] ?? 0;
              return (
                <div key={course.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[var(--primary)]">{course.deptLabel}</span>
                      <Link to={`/courses/${course.id}`} className="block font-extrabold text-base mt-0.5 hover:text-[var(--primary)]">
                        {course.title}
                      </Link>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--bg)]">{pct}٪</span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-[var(--bg)] overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--primary)] transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">{course.duration}</span>
                    <div className="flex gap-2">
                      <Link to={`/courses/${course.id}`} className="px-3 py-1.5 rounded-lg border border-[var(--border)] font-semibold">
                        سرفصل
                      </Link>
                      <Link to={`/lms/${course.id}`} className="px-3.5 py-1.5 rounded-lg bg-[var(--navy)] text-white font-semibold">
                        ورود به LMS
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Career, Skill Gap, Applications & Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resume & Skill Gap */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--gold)]" />
            <span>تحلیل شکاف شایستگی</span>
          </h2>
          {targetJob && (
            <div className="space-y-2 text-xs">
              <div className="text-[var(--muted)]">
                مقایسه مهارت های رزومه شما با <strong className="text-[var(--fg)]">{targetJob.title}</strong>:
              </div>
              {missingSkills.length === 0 ? (
                <div className="text-[var(--success)] font-bold">تمام مهارت های الزامی این شغل در رزومه شما ثبت شده اند.</div>
              ) : (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[var(--warning)]">مهارت های نیازمند توسعه:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <Link to="/career/resume" className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline">
            <FileText className="w-3.5 h-3.5" />
            <span>تکمیل رزومه و مهارت ها ←</span>
          </Link>

          {topCareerRole && (
            <div className="pt-3 border-t border-[var(--border)] space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--muted)]">
                <Compass className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>نزدیک‌ترین مسیر شغلی (بر اساس مهارت‌های اثبات‌شده)</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold">{topCareerRole.title}</span>
                {topCareerRole.matchPct !== null && (
                  <span className="font-extrabold text-[var(--primary)]">{topCareerRole.matchPct}٪ تطابق</span>
                )}
              </div>
              <Link
                to={`/career/skill-gap?role=${topCareerRole.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
              >
                <span>مشاهده شکاف مهارتی و برنامه ۹۰ روزه ←</span>
              </Link>
            </div>
          )}
        </div>

        {/* My Job Applications -- real applications (live stage) + any general requests (guest-style, tracked locally) */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[var(--primary)]" />
            <span>درخواست های شغلی من ({myJobApplications.length + myApplications.length})</span>
          </h2>
          {myJobApplications.length === 0 && myApplications.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز درخواست شغلی ثبت نکرده اید.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {myJobApplications.slice(0, 3).map((app) => (
                <div key={app.id} className="p-3 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold">{app.jobTitle}</div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">{app.trackingCode}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">{app.stage}</span>
                </div>
              ))}
              {myApplications.slice(0, 3).map((app) => (
                <div key={app.trackingCode} className="p-3 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold">{app.jobTitle}</div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">{app.trackingCode}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">{app.status}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/jobs" className="inline-block text-xs font-bold text-[var(--primary)] hover:underline">
            مشاهده فرصت های شغلی ←
          </Link>
        </div>

        {/* My Mentor Sessions (Phase 15) -- real bookings, no fake data */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[var(--primary)]" />
            <span>جلسات منتورینگ من ({myMentorSessions.length})</span>
          </h2>
          {myMentorSessions.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز جلسه منتورینگی رزرو نکرده اید.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {myMentorSessions.slice(0, 3).map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold">{s.mentorName}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {new Date(s.startsAt).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                    {MENTOR_SESSION_STATUS_LABEL[s.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link to="/mentors" className="inline-block text-xs font-bold text-[var(--primary)] hover:underline">
            مشاهده بازار منتورها ←
          </Link>
        </div>

        {/* My Packages (Phase 16) -- real bundled purchases, no fake data */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Layers className="w-5 h-5 text-[var(--primary)]" />
            <span>بسته‌های من ({myPackages.length})</span>
          </h2>
          {myPackages.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز بسته‌ای خریداری نکرده اید.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {myPackages.slice(0, 3).map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[var(--bg)] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{p.title}</span>
                    <span className="text-[11px] text-[var(--muted)]">{p.courses.length} دوره</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                    <div className="h-full bg-[var(--primary)]" style={{ width: `${p.avgProgress}%` }} />
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">{p.avgProgress}٪ پیشرفت میانگین</div>
                </div>
              ))}
            </div>
          )}
          <Link to="/packages" className="inline-block text-xs font-bold text-[var(--primary)] hover:underline">
            مشاهده بسته‌های آموزشی ←
          </Link>
        </div>

        {/* My Orders & Invoices (Phase 17) -- the order itself is the invoice */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--primary)]" />
            <span>سفارش‌ها و فاکتورهای من ({myOrders.length})</span>
          </h2>
          {myOrders.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز سفارشی ثبت نکرده‌اید.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {myOrders.slice(0, 5).map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-[var(--bg)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold">{o.invoiceNumber || o.id}</div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {(o.items || []).map((i) => i.title).join('، ') || '—'}
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="font-bold">{o.totalAmount.toLocaleString('fa-IR')} تومان</div>
                      <span
                        className={`text-[11px] font-bold ${
                          o.status === 'paid'
                            ? 'text-[var(--success)]'
                            : o.status === 'refunded'
                            ? 'text-[var(--muted)]'
                            : o.status === 'pending'
                            ? 'text-[var(--warning)]'
                            : 'text-[var(--error)]'
                        }`}
                      >
                        {o.status === 'paid'
                          ? 'پرداخت شده'
                          : o.status === 'refunded'
                          ? 'بازگشت وجه شده'
                          : o.status === 'pending'
                          ? 'در انتظار پرداخت'
                          : 'ناموفق'}
                      </span>
                    </div>
                  </div>
                  {o.refundRequest ? (
                    <div className="text-[11px] text-[var(--muted)]">
                      وضعیت درخواست بازگشت وجه: {o.refundRequest.status}
                    </div>
                  ) : o.refundEligible ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="دلیل درخواست بازگشت وجه"
                        value={refundReasonDraft[o.id] || ''}
                        onChange={(e) => setRefundReasonDraft((d) => ({ ...d, [o.id]: e.target.value }))}
                        className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRequestRefund(o.id)}
                        disabled={refundBusyOrderId === o.id || !(refundReasonDraft[o.id] || '').trim()}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--error)]/40 text-[var(--error)] font-bold text-[11px] disabled:opacity-50"
                      >
                        درخواست بازگشت وجه
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart & Certificates */}
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--primary)]" />
              <span>سبد و گواهینامه ها</span>
            </h2>
            {cartCourses.length > 0 && (
              <button type="button" onClick={() => setCartOpen(true)} className="text-xs font-bold text-[var(--primary)] hover:underline">
                تکمیل سبد ({cartCourses.length})
              </button>
            )}
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[var(--muted)]">
              <Award className="w-4 h-4 text-[var(--gold)]" />
              <span>تعداد گواهینامه های ثبت شده در سامانه: {certificates.length}</span>
            </div>
            <Link to="/verify" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>استعلام کد گواهینامه</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Phase 10: real, explainable course recommendations -- only rendered
          when a real signal produced at least one item. */}
      {recommendedCourses.length > 0 && (
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[var(--gold)]" />
            <span>دوره‌های پیشنهادی برای شما</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recommendedCourses.map((rec) => (
              <Link
                key={rec.courseId}
                to={`/courses/${rec.courseId}`}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] transition space-y-1.5"
              >
                <div className="font-bold text-sm">{rec.title}</div>
                <div className="text-[11px] text-[var(--muted)]">{rec.reason}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Corporate Academy: org membership + courses assigned by an employer */}
      <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[var(--primary)]" />
          <span>آکادمی سازمانی</span>
        </h2>

        {assignedCourses.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold">دوره های محول شده توسط سازمان شما:</div>
            {assignedCourses.map((a) => (
              <Link
                key={a.courseId}
                to={`/courses/${a.courseId}`}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg)] text-xs hover:border-[var(--primary)] border border-transparent transition"
              >
                <span className="font-semibold">{a.title}</span>
                <ArrowLeft className="w-3.5 h-3.5 text-[var(--primary)]" />
              </Link>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-[var(--border)] space-y-2">
          <div className="text-xs font-bold">پیوستن به سازمان با کد دعوت</div>
          <div className="flex gap-2">
            <input
              value={orgCode}
              onChange={(e) => setOrgCode(e.target.value)}
              placeholder="کد دعوت سازمان"
              dir="ltr"
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
            <button
              type="button"
              onClick={handleJoinOrg}
              disabled={orgJoining}
              className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60 shrink-0"
            >
              {orgJoining ? 'در حال پیوستن...' : 'پیوستن'}
            </button>
          </div>
          {orgJoinMsg && <p className="text-xs text-[var(--muted)]">{orgJoinMsg}</p>}
        </div>
      </div>

      <AccountSecurityPanel />
    </div>
  );
}
