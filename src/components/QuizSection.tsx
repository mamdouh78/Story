import React, { useState, useMemo } from 'react';
import { PROPHETS, QuizQuestion } from '../data/prophetsData';
import { Award, CheckCircle2, XCircle, RotateCcw, Star } from 'lucide-react';

interface QuizItem extends QuizQuestion {
  prophetId: string;
  prophetName: string;
}

export const QuizSection: React.FC = () => {
  const [selectedProphetFilter, setSelectedProphetFilter] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const filteredQuestions: QuizItem[] = useMemo(() => {
    const pool = PROPHETS.flatMap(p =>
      p.quiz.map(q => ({ ...q, prophetId: p.id, prophetName: p.name }))
    );
    if (selectedProphetFilter === 'all') return pool;
    return pool.filter(q => q.prophetId === selectedProphetFilter);
  }, [selectedProphetFilter]);

  const currentQ = filteredQuestions[currentIndex] || filteredQuestions[0];

  const handleFilterChange = (prophetId: string) => {
    setSelectedProphetFilter(prophetId);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsAnswered(false);
    setIsFinished(false);
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === currentQ.correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsAnswered(false);
    setIsFinished(false);
  };

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
          <div className="w-24 h-24 mx-auto rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-5xl shadow-inner">
            🏆
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              أحسنت يا بطل! أنهيت الاختبار بنجاح
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              بارك الله فيك، لقد أجبت بشكل رائع على أسئلة قصص الأنبياء الموثقة.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-900 dark:text-amber-200 font-bold text-lg tabular-nums">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
            <span>النتيجة: {score} من {filteredQuestions.length}</span>
          </div>

          <div className="pt-4 flex justify-center gap-4">
            <button
              onClick={handleRestart}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md transition-transform transform hover:scale-105"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة الاختبار</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      
      {/* Prophet Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">اختر موضوع الاختبار</h2>
          <p className="text-xs text-slate-500">يمكنك اختيار مسابقة شاملة لكل الأنبياء أو لقصة نبي محدد</p>
        </div>

        <select
          value={selectedProphetFilter}
          onChange={e => handleFilterChange(e.target.value)}
          className="w-full sm:w-auto bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">جميع قصص الأنبياء ({PROPHETS.reduce((acc, p) => acc + p.quiz.length, 0)} سؤالاً)</option>
          {PROPHETS.map(p => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.quiz.length} أسئلة)
            </option>
          ))}
        </select>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        
        {/* Quiz header */}
        <div className="flex items-center justify-between border-b border-amber-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
            <Award className="w-5 h-5 text-amber-600" />
            <span>مسابقة قصص الأنبياء · {currentQ.prophetName}</span>
          </div>
          <span className="text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums">
            السؤال {currentIndex + 1} من {filteredQuestions.length}
          </span>
        </div>

        {/* Question */}
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">
          {currentQ.question}
        </h3>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            let btnStyle = "bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800";
            
            if (isAnswered) {
              if (idx === currentQ.correctIndex) {
                btnStyle = "bg-emerald-100 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold";
              } else if (idx === selectedOption) {
                btnStyle = "bg-rose-100 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200";
              } else {
                btnStyle = "opacity-50 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-right p-4 rounded-2xl border transition-all flex items-center justify-between text-sm sm:text-base font-semibold ${btnStyle}`}
              >
                <span>{opt}</span>
                {isAnswered && idx === currentQ.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation & Next */}
        {isAnswered && (
          <div className="bg-amber-50/80 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700 rounded-2xl p-4 space-y-3 animate-in fade-in duration-200">
            <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
              الشرح والفائدة الموثقة:
            </p>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              {currentQ.explanation}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-transform transform hover:scale-105"
              >
                {currentIndex < filteredQuestions.length - 1 ? 'السؤال التالي ←' : 'عرض النتيجة النهائية'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
