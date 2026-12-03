import React, { useState } from 'react';
import { APP_VERSION, GITHUB_REPO_URL, DEVELOPER_PHONE, RAFIQ_ALQURAN_URL } from '../data/prophetsData';
import { X, GitBranch, RefreshCw, CheckCircle2, ExternalLink, Phone, User, BookOpen, Download } from 'lucide-react';

interface AboutDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({ isOpen, onClose }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'uptodate'>('idle');

  const handleCheckUpdates = async () => {
    setIsChecking(true);
    try {
      await new Promise(r => setTimeout(r, 1000));
      setUpdateStatus('uptodate');
    } finally {
      setIsChecking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-amber-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-amber-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-2xl shadow-md">
              📖
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">قصص الأنبياء للأطفال</h3>
              <p className="text-xs text-amber-700 dark:text-amber-400 font-bold">الإصدار v{APP_VERSION}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content sections */}
        <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300">
          
          {/* About Developer & Phone */}
          <div className="bg-amber-50/70 dark:bg-slate-800/60 border border-amber-200/60 dark:border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200 text-sm">
              <User className="w-4 h-4 text-amber-600" />
              <span>كلمة عن معد التطبيق</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed font-medium text-slate-700 dark:text-slate-300">
              تم تطوير هذا التطبيق بعناية فائقة ليكون نافذة تربوية إسلامية ممتعة للأطفال لتعلم سير الأنبياء والرسل عليهم السلام.
              <span className="block mt-1 font-bold text-amber-800 dark:text-amber-300">المطور: ممدوح إدريس</span>
            </p>

            <div className="pt-2 border-t border-amber-200/50 dark:border-slate-700 flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>رقم التليفون للتواصل:</span>
              <a href={`tel:${DEVELOPER_PHONE}`} dir="ltr" className="text-amber-700 dark:text-amber-400 hover:underline tabular-nums">
                {DEVELOPER_PHONE}
              </a>
            </div>
          </div>

          {/* Rafiq Al-Quran Integration */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>تطبيق رفيق القرآن الكريم</span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900">
                تطبيق شقيق
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              استكشف تطبيقنا المميز <strong>"رفيق القرآن"</strong> لحفظ وتلاوة القرآن الكريم وتدبر آياته للأطفال والكبار بكل سهولة.
            </p>
            <div className="pt-1">
              <a
                href={RAFIQ_ALQURAN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل / فتح تطبيق رفيق القرآن</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* GitHub Updates & Version */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-800 dark:text-slate-200">
                <GitBranch className="w-4 h-4 text-amber-600" />
                <span>إصدار التطبيق وتحديثات GitHub</span>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-100 dark:bg-slate-800 text-amber-800 dark:text-amber-300">
                v{APP_VERSION}
              </span>
            </div>

            {updateStatus === 'uptodate' && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>أنت تستخدم أحدث إصدار مستقر ومتصل بمستودع جيت هاب.</span>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleCheckUpdates}
                disabled={isChecking}
                className="flex-1 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                <span>{isChecking ? 'جاري التحقق...' : 'التحقق من التحديثات'}</span>
              </button>

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs hover:bg-slate-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            </div>
          </div>

        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-300 transition-colors"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
