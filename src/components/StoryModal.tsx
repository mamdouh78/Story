import React, { useState, useEffect } from 'react';
import { Prophet } from '../data/prophetsData';
import { StoryVideoPlayer } from './StoryVideoPlayer';
import {
  X,
  Volume2,
  VolumeX,
  Video,
  BookOpen,
  Sparkles,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlignJustify,
} from 'lucide-react';

interface StoryModalProps {
  prophet: Prophet;
  initialMode: 'read' | 'video';
  onClose: () => void;
  onAskAi: (prophetName: string, query: string) => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({ prophet, initialMode, onClose, onAskAi }) => {
  const [mode, setMode] = useState<'read' | 'video'>(initialMode);
  const [readViewMode, setReadViewMode] = useState<'chapters' | 'full'>('chapters');
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  const toggleAudioNarration = (text: string) => {
    if (!('speechSynthesis' in window)) {
      return;
    }

    if (isPlayingAudio) {
      stopAudio();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.88;
    utterance.pitch = 1.05;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
  };

  const currentChapter = prophet.chapters[activeChapterIndex];
  const fullStoryText = prophet.chapters.map((c) => `${c.title}. ${c.text}`).join(' ');

  return (
    <div className="fixed inset-0 z-50 w-full h-[100dvh] bg-white dark:bg-slate-950 flex flex-col overflow-hidden animate-in fade-in duration-200">
      
      {/* Full-screen Top Header */}
      <div className={`px-4 sm:px-6 py-3.5 sm:py-4 ${prophet.colorTheme.bg} border-b ${prophet.colorTheme.border} flex items-center justify-between gap-3 shrink-0`}>
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              stopAudio();
              onClose();
            }}
            className="w-10 h-10 rounded-xl bg-white/85 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 hover:bg-white transition-colors shadow-sm shrink-0"
            aria-label="العودة"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl shrink-0">
            {prophet.iconSymbol}
          </div>

          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white truncate">
              {prophet.name}
            </h2>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 font-medium truncate">
              {prophet.title} · {prophet.quranSurah}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            stopAudio();
            onClose();
          }}
          className="w-10 h-10 rounded-full bg-white/85 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-white transition-colors shadow-sm shrink-0"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Authentic Source Banner */}
      <div className="px-4 sm:px-6 py-2 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-200/60 dark:border-emerald-900/50 flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200 font-semibold shrink-0">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="truncate">المصدر الموثق: {prophet.sourceReference}</span>
      </div>

      {/* Mode Switcher Toolbar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 sm:px-6 py-2.5 gap-2 shrink-0">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setMode('read');
              stopAudio();
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'read'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>قراءة القصة والصوت</span>
          </button>

          <button
            onClick={() => {
              setMode('video');
              stopAudio();
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'video'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>فيديو القصة صوت وصورة</span>
          </button>
        </div>

        {mode === 'read' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setReadViewMode((prev) => (prev === 'chapters' ? 'full' : 'chapters'));
                stopAudio();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                readViewMode === 'full'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              <AlignJustify className="w-3.5 h-3.5" />
              <span>{readViewMode === 'full' ? 'عرض فصول القصة' : 'عرض القصة كاملة'}</span>
            </button>

            <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
              <button
                onClick={() => setFontSize('normal')}
                className={`px-2 py-1 rounded-lg font-bold ${fontSize === 'normal' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                عادي
              </button>
              <button
                onClick={() => setFontSize('large')}
                className={`px-2 py-1 rounded-lg font-bold ${fontSize === 'large' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                متوسط
              </button>
              <button
                onClick={() => setFontSize('xlarge')}
                className={`px-2 py-1 rounded-lg font-bold ${fontSize === 'xlarge' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                كبير
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Full-screen Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {mode === 'video' ? (
            <>
              <StoryVideoPlayer prophet={prophet} />

              {/* Moral Lessons underneath player */}
              <div className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 rounded-3xl p-5 sm:p-6 space-y-3">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>العبر والعقيدة المستفادة من قصة {prophet.name}:</span>
                </h4>
                <ul className="space-y-2">
                  {prophet.moralLessons.map((lesson, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
                      <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{lesson}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="space-y-6">
              {readViewMode === 'full' ? (
                /* Full Story Continuous View */
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 rounded-2xl p-4">
                    <span className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      القصة الكاملة لنبي الله {prophet.name} ({prophet.chapters.length} فصول)
                    </span>
                    <button
                      onClick={() => toggleAudioNarration(fullStoryText)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
                        isPlayingAudio
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                    >
                      {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isPlayingAudio ? 'إيقاف الصوت' : 'استمع للقصة كاملة'}</span>
                    </button>
                  </div>

                  {prophet.chapters.map((ch, idx) => (
                    <div
                      key={idx}
                      className="bg-amber-50/40 dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                          {idx + 1}. {ch.title}
                        </h3>
                      </div>

                      {ch.quranVerse && (
                        <div className="bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 text-center">
                          <p className="text-base sm:text-lg font-bold text-amber-900 dark:text-amber-200 leading-loose">
                            {ch.quranVerse}
                          </p>
                        </div>
                      )}

                      <p
                        className={`text-slate-700 dark:text-slate-200 leading-loose font-medium ${
                          fontSize === 'normal' ? 'text-base' : fontSize === 'large' ? 'text-lg' : 'text-xl'
                        }`}
                      >
                        {ch.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                /* Chapter-by-Chapter View */
                <>
                  <div className="flex flex-wrap gap-2">
                    {prophet.chapters.map((ch, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setActiveChapterIndex(idx);
                          stopAudio();
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          activeChapterIndex === idx
                            ? 'bg-amber-600 text-white shadow-md'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        الفصل {idx + 1}: {ch.title}
                      </button>
                    ))}
                  </div>

                  <div className="bg-amber-50/50 dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-5 sm:p-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                        الفصل {activeChapterIndex + 1} من {prophet.chapters.length}
                      </span>

                      <button
                        onClick={() => toggleAudioNarration(`${currentChapter.title}. ${currentChapter.text}`)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
                          isPlayingAudio
                            ? 'bg-rose-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-slate-700 hover:bg-amber-50'
                        }`}
                      >
                        {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        <span>{isPlayingAudio ? 'إيقاف الصوت' : 'استمع للفصل بصوت ناطق'}</span>
                      </button>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {currentChapter.title}
                    </h3>

                    {currentChapter.quranVerse && (
                      <div className="bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 text-center">
                        <p className="text-base sm:text-lg font-bold text-amber-900 dark:text-amber-200 leading-loose">
                          {currentChapter.quranVerse}
                        </p>
                      </div>
                    )}

                    <p
                      className={`text-slate-700 dark:text-slate-200 leading-loose font-medium ${
                        fontSize === 'normal' ? 'text-base' : fontSize === 'large' ? 'text-lg' : 'text-xl'
                      }`}
                    >
                      {currentChapter.text}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-amber-200/50 dark:border-slate-700">
                      <button
                        disabled={activeChapterIndex === 0}
                        onClick={() => {
                          setActiveChapterIndex((prev) => Math.max(0, prev - 1));
                          stopAudio();
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold disabled:opacity-40 border border-amber-200 dark:border-slate-700"
                      >
                        <ArrowRight className="w-4 h-4" />
                        <span>الفصل السابق</span>
                      </button>

                      <button
                        disabled={activeChapterIndex === prophet.chapters.length - 1}
                        onClick={() => {
                          setActiveChapterIndex((prev) => Math.min(prophet.chapters.length - 1, prev + 1));
                          stopAudio();
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold disabled:opacity-40 shadow-sm"
                      >
                        <span>الفصل التالي</span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Moral Lessons */}
              <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 rounded-3xl p-5 sm:p-6 space-y-3">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>العبر والعقيدة المستفادة من قصة {prophet.name}:</span>
                </h4>
                <ul className="space-y-2">
                  {prophet.moralLessons.map((lesson, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
                      <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{lesson}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Footer Action Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <button
          onClick={() => {
            stopAudio();
            onAskAi(
              prophet.name,
              `اشرح لي المزيد عن قصة نبي الله ${prophet.name} وفق منهج أهل السنة والجماعة بأسلوب شيق للأطفال`
            );
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>اسأل المساعد الذكي</span>
        </button>

        <button
          onClick={() => {
            stopAudio();
            onClose();
          }}
          className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 transition-colors"
        >
          العودة للقائمة
        </button>
      </div>
    </div>
  );
};
