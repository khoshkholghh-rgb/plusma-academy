import { useReducedMotion } from 'framer-motion';
import { useState, type MouseEvent } from 'react';

export function Academy3DScene() {
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const motionDisabled = Boolean(prefersReduced) || paused;

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (motionDisabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 10).toFixed(2)),
    });
  };

  return (
    <div
      className="scene-3d"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="card-3d rounded-3xl bg-[var(--navy-deep)] border border-white/15 p-6 space-y-5 shadow-2xl"
        style={{
          transform: motionDisabled ? 'none' : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-bold text-[var(--primary)]">مدار سه بعدی شایستگی تا اشتغال</span>
          <button
            type="button"
            onClick={() => {
              setPaused((v) => !v);
              setTilt({ rx: 0, ry: 0 });
            }}
            aria-pressed={motionDisabled}
            className="px-2.5 py-1 rounded-md bg-[var(--primary)]/20 text-[var(--primary)] font-semibold hover:bg-[var(--primary)]/30 transition"
          >
            {motionDisabled ? 'حالت ثابت' : '3D تعاملی'}
          </button>
        </div>

        <div className={`grid grid-cols-2 gap-3 ${motionDisabled ? '' : 'layer-3d-float'}`}>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="text-xs font-bold text-[var(--primary)]">۱. نیازسنجی و آموزش</div>
            <div className="text-xs text-slate-300 leading-relaxed">مسیرهای مهارتی بر پایه نیاز واقعی بازار کار</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="text-xs font-bold text-white">۲. ارزیابی و گواهینامه</div>
            <div className="text-xs text-slate-300 leading-relaxed">سنجش عملی و صدور گواهی معتبر با QR</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="text-xs font-bold text-white">۳. رزومه و شکاف مهارت</div>
            <div className="text-xs text-slate-300 leading-relaxed">تطبیق شفاف شایستگی ها با مشاغل</div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--primary)]/25 border border-[var(--primary)]/50 space-y-1.5">
            <div className="text-xs font-bold text-[var(--primary)]">۴. اتصال به کارفرما</div>
            <div className="text-xs text-white leading-relaxed">معرفی هدفمند به فرصت های شغلی معتبر</div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
          <span>چرخه یکپارچه پلاسما آکادمی</span>
          <span className="font-mono text-[var(--primary)]">From Learning to Career</span>
        </div>
      </div>
    </div>
  );
}
