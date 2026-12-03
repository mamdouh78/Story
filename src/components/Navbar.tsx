import React from 'react';
import { BookOpen, Video, Award, Palette, Sparkles } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeTab: 'stories' | 'videos' | 'quiz' | 'coloring';
  setActiveTab: (tab: 'stories' | 'videos' | 'quiz' | 'coloring') => void;
  onOpenAiChat: () => void;
  onOpenAboutModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAiChat, onOpenAboutModal }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-amber-100 dark:border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand / App Logo clickable to open About & Version Modal */}
        <div 
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={onOpenAboutModal}
          title="اضغط هنا لمعرفة تفاصيل التطبيق، الإصدار، ومعد التطبيق"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-2xl shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
            📖
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-amber-700 to-amber-900 dark:from-amber-300 dark:to-amber-500 bg-clip-text text-transparent">
              قصص الأنبياء
            </h1>
            <p className="text-xs text-amber-800/80 dark:text-amber-300/80 font-medium">صوت وصورة للأطفال</p>
          </div>
        </div>

        {/* Nav tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-amber-50/80 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-amber-200/60 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('stories')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'stories'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>القصص والمقروءة</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'videos'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>مرئيات وفيديوهات</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'quiz'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>اختبر معلوماتك</span>
          </button>

          <button
            onClick={() => setActiveTab('coloring')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'coloring'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>استوديو التلوين</span>
          </button>
        </nav>

        {/* Install & AI Companion buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <PWAInstallButton />
          <button
            onClick={onOpenAiChat}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/20 hover:from-purple-700 hover:to-indigo-700 transition-all transform hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
            <span className="hidden sm:inline">اسأل مساعد القصص الذكي</span>
            <span className="sm:hidden">المساعد الذكي</span>
          </button>
        </div>

      </div>

      {/* Mobile Nav bar */}
      <div className="flex md:hidden border-t border-amber-100 dark:border-slate-800 bg-amber-50/50 dark:bg-slate-900 px-2 py-2 justify-around">
        <button
          onClick={() => setActiveTab('stories')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
            activeTab === 'stories' ? 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-slate-800' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>القصص</span>
        </button>

        <button
          onClick={() => setActiveTab('videos')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
            activeTab === 'videos' ? 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-slate-800' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Video className="w-5 h-5" />
          <span>فيديو</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
            activeTab === 'quiz' ? 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-slate-800' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Award className="w-5 h-5" />
          <span>اختبارات</span>
        </button>

        <button
          onClick={() => setActiveTab('coloring')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
            activeTab === 'coloring' ? 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-slate-800' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Palette className="w-5 h-5" />
          <span>تلوين</span>
        </button>
      </div>
    </header>
  );
};
