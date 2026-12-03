import React, { useState } from 'react';
import { PROPHETS, Prophet, DEVELOPER_PHONE, RAFIQ_ALQURAN_URL } from './data/prophetsData';
import { Navbar } from './components/Navbar';
import { ProphetCard } from './components/ProphetCard';
import { StoryModal } from './components/StoryModal';
import { QuizSection } from './components/QuizSection';
import { ColoringActivity } from './components/ColoringActivity';
import { AiStoryChatModal } from './components/AiStoryChatModal';
import { AboutDeveloperModal } from './components/AboutDeveloperModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { Search, Sparkles, BookOpen, Video, Heart, Info, Phone, ExternalLink } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'stories' | 'videos' | 'quiz' | 'coloring'>('stories');
  const [selectedProphet, setSelectedProphet] = useState<Prophet | null>(null);
  const [initialStoryMode, setInitialStoryMode] = useState<'read' | 'video'>('read');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [aiProphetName, setAiProphetName] = useState('الأنبياء');
  const [aiInitialQuery, setAiInitialQuery] = useState('');

  const filteredProphets = PROPHETS.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenStory = (prophet: Prophet, mode: 'read' | 'video') => {
    setSelectedProphet(prophet);
    setInitialStoryMode(mode);
  };

  const handleOpenAiChat = (prophetName: string = 'الأنبياء', query: string = '') => {
    setAiProphetName(prophetName);
    setAiInitialQuery(query);
    setIsAiModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-amber-50/40 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAiChat={() => handleOpenAiChat('الأنبياء', '')}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero Section */}
        {activeTab === 'stories' && (
          <div className="relative rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white p-8 sm:p-12 overflow-hidden shadow-xl">
            <div className="absolute -left-10 -bottom-10 w-64 h-64 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute right-10 top-10 w-48 h-48 rounded-full bg-amber-400/20 blur-xl"></div>
            
            <div className="relative z-10 max-w-2xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-100">
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>القصص القرآنية والسيرة النبوية للأطفال · منهج أهل السنة والجماعة</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-snug">
                استمتع بقصص الأنبياء صوت وصورة، واكتشف أروع العبر والأخلاق
              </h2>
              <p className="text-amber-100 text-sm sm:text-base leading-relaxed font-medium">
                موسوعة تربوية إسلامية مصممة لأطفالنا الأحباء وفق منهج أهل السنة والجماعة والمصادر المعتمدة بالأزهر الشريف، تجمع بين القصص الموثقة والقراءات الصوتية والفيديوهات والمسابقات.
              </p>

              {/* Search Bar inside Hero */}
              <div className="pt-4 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن اسم نبي (مثلاً: نوح، يوسف، موسى)..."
                    className="w-full bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white placeholder-slate-500 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-semibold shadow-inner focus:outline-none focus:ring-2 focus:ring-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Stories */}
        {activeTab === 'stories' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-600" />
                <span>قائمة الأنبياء والرسل عليهم السلام ({filteredProphets.length})</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProphets.map(prophet => (
                <ProphetCard
                  key={prophet.id}
                  prophet={prophet}
                  onSelectStory={handleOpenStory}
                />
              ))}
            </div>

            {filteredProphets.length === 0 && (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-amber-200 dark:border-slate-800 space-y-3">
                <div className="text-4xl">🔍</div>
                <h4 className="font-bold text-lg">لم يتم العثور على نتائج</h4>
                <p className="text-xs text-slate-500">حاول البحث باسم نبي آخر مثل: إبراهيم أو محمد.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Videos */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-3xl p-6 sm:p-8 flex items-center justify-between">
              <div className="space-y-2 max-w-xl">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-200/60 text-amber-900 dark:text-amber-200">
                  قسم المرئيات للأطفال
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  فيديوهات قصص الأنبياء الكرتونية
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  شاهد أفضل الرسوم المتحركة والمسلسلات الكرتونية التعليمية لكل نبي من أنبياء الله.
                </p>
              </div>
              <div className="hidden sm:flex text-5xl">
                🎬
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROPHETS.map(prophet => (
                <div
                  key={prophet.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-amber-200/60 dark:border-slate-800 shadow-md flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-slate-800 flex items-center justify-center text-2xl shadow-sm">
                      {prophet.iconSymbol}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{prophet.name}</h4>
                      <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">{prophet.title}</p>
                    </div>
                  </div>

                  <div
                    onClick={() => handleOpenStory(prophet, 'video')}
                    className="relative aspect-video rounded-2xl bg-slate-900 overflow-hidden flex items-center justify-center text-white group shadow-inner cursor-pointer"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 to-slate-900 opacity-90 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative z-10 text-center p-4 space-y-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        ▶️
                      </div>
                      <p className="text-xs font-bold">فيديو قصة {prophet.name}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenStory(prophet, 'video')}
                    className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    <span>مشاهدة الفيديو الآن</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Quiz */}
        {activeTab === 'quiz' && <QuizSection />}

        {/* Tab Content: Coloring */}
        {activeTab === 'coloring' && <ColoringActivity />}

      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white dark:bg-slate-900 border-t border-amber-100 dark:border-slate-800 py-8 text-center text-xs text-slate-600 dark:text-slate-400 space-y-3">
        <p className="font-bold flex items-center justify-center gap-1">
          <span>صُنع بحب لأطفالنا الأحباء لتعلم قصص الأنبياء</span>
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <span>تطوير: <strong>ممدوح إدريس</strong></span>
          <span>·</span>
          <a href={`tel:${DEVELOPER_PHONE}`} dir="ltr" className="hover:text-amber-700 inline-flex items-center gap-1 font-bold tabular-nums">
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span>{DEVELOPER_PHONE}</span>
          </a>
          <span>·</span>
          <a
            href={RAFIQ_ALQURAN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>تطبيق رفيق القرآن</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>·</span>
          <button
            onClick={() => setIsAboutModalOpen(true)}
            className="text-amber-700 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-1"
          >
            <Info className="w-3.5 h-3.5" />
            <span>عن التطبيق والتحديثات</span>
          </button>
        </div>

        <p>© 2026 تطبيق قصص الأنبياء صوت وصورة للأطفال</p>
      </footer>

      {/* Story Modal */}
      {selectedProphet && (
        <StoryModal
          prophet={selectedProphet}
          initialMode={initialStoryMode}
          onClose={() => setSelectedProphet(null)}
          onAskAi={(pName, query) => {
            setSelectedProphet(null);
            handleOpenAiChat(pName, query);
          }}
        />
      )}

      {/* AI Chat Modal */}
      <AiStoryChatModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        initialProphet={aiProphetName}
        initialQuery={aiInitialQuery}
      />

      {/* About Developer & Version Modal (Triggered by clicking app icon/image) */}
      <AboutDeveloperModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

      {/* Offline Status Toast */}
      <OfflineIndicator />
    </div>
  );
}
