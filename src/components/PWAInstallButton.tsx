import React, { useState } from 'react';
import { Download, Smartphone, X, WifiOff } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
        title="تثبيت التطبيق على الهاتف أو الكمبيوتر"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">تثبيت التطبيق</span>
        <span className="sm:hidden">تثبيت</span>
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowGuide(true)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors"
        title="طريقة تثبيت التطبيق أو تحويله لأندرويد"
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span className="hidden lg:inline">تثبيت على الهاتف</span>
        <span className="lg:hidden">تثبيت</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-amber-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600" />
                <span>تثبيت التطبيق على الهاتف</span>
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <p>1. اضغط على زر <strong>المشاركة (Share)</strong> أسفل متصفح Safari.</p>
                <p>2. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</p>
                <p>3. سيعمل التطبيق بأيقونة مستقلة وبملء الشاشة.</p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <p>
                  <strong>للتثبيت المباشر على أندرويد (كتطبيق مستقل):</strong>
                </p>
                <p>1. افتح رابط المشاركة العام في متصفح Chrome على هاتفك.</p>
                <p>2. اضغط على قائمة النقاط الثلاث أعلى المتصفح ثم اختر <strong>تثبيت التطبيق (Install app)</strong>.</p>
                <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                  كما أن التطبيق متوافق تماماً مع <strong>PWABuilder.com</strong> لاستخراج ملف APK مباشر من رابط المشاركة المنشور.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[75] flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg">
      <WifiOff className="w-4 h-4" />
      <span>وضع عدم الاتصال — يتم عرض القصص المحفوظة</span>
    </div>
  );
};
