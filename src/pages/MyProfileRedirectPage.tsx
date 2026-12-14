import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface MyProfileResponse {
  profile: { username: string };
}

// Thin redirect: /profile -> /p/:username (auto-provisioning the profile on first visit).
export function MyProfileRedirectPage() {
  usePageMeta({
    title: 'پروفایل حرفه ای من | پلاسما آکادمی',
    description: 'مشاهده و ویرایش پروفایل حرفه ای شما در پلاسما آکادمی.',
    path: '/profile',
    noindex: true,
  });

  return (
    <AuthGate
      requiredRoles={['admin', 'instructor', 'student', 'employer']}
      title="ورود به پروفایل حرفه ای"
      subtitle="برای مشاهده و ویرایش پروفایل حرفه ای خود وارد حساب کاربری شوید."
    >
      {() => <RedirectToOwnProfile />}
    </AuthGate>
  );
}

function RedirectToOwnProfile() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<MyProfileResponse>('/api/profile/me')
      .then((res) => {
        if (active) navigate(`/p/${res.profile.username}`, { replace: true });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'خطا در بارگذاری پروفایل.');
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  if (error) {
    return <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-[var(--error)]">{error}</div>;
  }
  return <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-[var(--muted)]">در حال انتقال به پروفایل شما...</div>;
}
