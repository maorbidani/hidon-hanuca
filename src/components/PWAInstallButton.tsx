import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'hero' }> = ({
  variant = 'hero',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#112042]/90 hover:bg-[#172A54] border border-amber-400/35 text-xs sm:text-sm font-semibold text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>התקן כאפליקציה על המסך</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md bg-[#112042] border border-white/15 rounded-3xl p-6 text-right shadow-2xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 id="pwa-guide-title" className="text-lg font-display font-bold text-white">
                  התקנת החידון כאייקון במסך הבית
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="סגור"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-slate-200 leading-relaxed mb-6">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-bold text-amber-400">1.</span>
                  <span>
                    פתחו את קישור האפליקציה ישירות בדפדפן <strong>Safari</strong> ולחצו על כפתור{' '}
                    <strong className="inline-flex items-center gap-1 text-white">
                      השיתוף <Share className="w-3.5 h-3.5" />
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-bold text-amber-400">2.</span>
                  <span>
                    גללו מטה ובחרו באפשרות <strong>״הוספה למסך הבית״</strong> (Add to Home Screen).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-bold text-amber-400">3.</span>
                  <span>לחצו על ״הוסף״ — האפליקציה תופיע כאייקון חנוכייה במסך הבית.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-slate-200 leading-relaxed mb-6">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-bold text-amber-400">1.</span>
                  <span>
                    פתחו את הקישור של האפליקציה בחלון דפדפן עצמאי (Chrome / Edge, מחוץ למסגרת תצוגה מקדימה).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-bold text-amber-400">2.</span>
                  <span>
                    לחצו על אייקון ההתקנה בשורת הכתובת או בתפריט הדפדפן על{' '}
                    <strong>״התקנת אפליקציה״ / ״הוספה למסך הבית״</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer"
            >
              הבנתי, סגור
            </button>
          </div>
        </div>
      )}
    </>
  );
};
