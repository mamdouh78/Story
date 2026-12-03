import React from 'react';
import { Prophet } from '../data/prophetsData';
import { BookOpen, Video, Heart, Sparkles } from 'lucide-react';

interface ProphetCardProps {
  prophet: Prophet;
  onSelectStory: (prophet: Prophet, mode: 'read' | 'video') => void;
}

export const ProphetCard: React.FC<ProphetCardProps> = ({ prophet, onSelectStory }) => {
  return (
    <div className={`rounded-3xl p-6 border ${prophet.colorTheme.bg} ${prophet.colorTheme.border} shadow-lg shadow-amber-900/5 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between group`}>
      
      <div>
        {/* Top Header inside card */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 shadow-md flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
            {prophet.iconSymbol}
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 text-amber-800 dark:text-amber-300 shadow-sm border border-amber-200/50">
            {prophet.quranSurah}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">
          {prophet.name}
        </h3>
        <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-3">
          {prophet.title}
        </p>

        {/* Summary */}
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 line-clamp-3">
          {prophet.summary}
        </p>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-amber-200/40 dark:border-slate-700/50">
        <button
          onClick={() => onSelectStory(prophet, 'read')}
          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs shadow-sm hover:bg-amber-50 dark:hover:bg-slate-700 border border-amber-200/60 dark:border-slate-700 transition-colors"
        >
          <BookOpen className="w-4 h-4 text-amber-600" />
          <span>اقرأ القصة</span>
        </button>

        <button
          onClick={() => onSelectStory(prophet, 'video')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs shadow-md transition-all ${prophet.colorTheme.accent}`}
        >
          <Video className="w-4 h-4" />
          <span>شاهد فيديو</span>
        </button>
      </div>

    </div>
  );
};
