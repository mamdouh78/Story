import React, { useState } from 'react';
import { Palette, Sparkles, RefreshCw, Check } from 'lucide-react';

interface ColoringTemplate {
  id: string;
  title: string;
  symbol: string;
  description: string;
  colorPalette: string[];
}

const TEMPLATES: ColoringTemplate[] = [
  {
    id: 'nuh-ark',
    title: 'سفينة نوح عليه السلام',
    symbol: '🚢',
    description: 'سفينة النجاة التي حملت المؤمنين والحيوانات في الطوفان المبارك.',
    colorPalette: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b']
  },
  {
    id: 'ibrahim-fire',
    title: 'نار إبراهيم الباردة',
    symbol: '🔥',
    description: 'النار التي جعلها الله برداً وسلاماً على خليله إبراهيم.',
    colorPalette: ['#f97316', '#eab308', '#ef4444', '#3b82f6', '#10b981', '#a855f7']
  },
  {
    id: 'musa-staff',
    title: 'عصا موسى المعجزة',
    symbol: '🪄',
    description: 'العصا المباركة التي تحولت لآية عظيمة وانشق بها البحر.',
    colorPalette: ['#14b8a6', '#0284c7', '#eab308', '#22c55e', '#a855f7', '#78716c']
  },
  {
    id: 'yusuf-star',
    title: 'كوكب وقمر يوسف الصديق',
    symbol: '⭐',
    description: 'الرؤيا العظيمة التي رأى فيها الأحد عشر كوكباً والشمس والقمر.',
    colorPalette: ['#eab308', '#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4', '#f97316']
  }
];

export const ColoringActivity: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<ColoringTemplate>(TEMPLATES[0]);
  const [selectedColor, setSelectedColor] = useState(TEMPLATES[0].colorPalette[0]);
  const [paintedElements, setPaintedElements] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);

  const handlePaintPart = (partIndex: number) => {
    setPaintedElements(prev => ({ ...prev, [partIndex]: selectedColor }));
  };

  const handleReset = () => {
    setPaintedElements({});
    setIsCompleted(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="w-6 h-6 text-amber-600" />
            <span>استوديو التلوين والقصص التفاعلية</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            اختر لوحة من قصص الأنبياء، واختر ألوانك المفضلة لتلوين تفاصيل المشهد!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTemplate(t);
                setSelectedColor(t.colorPalette[0]);
                setPaintedElements({});
                setIsCompleted(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedTemplate.id === t.id
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-amber-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-100'
              }`}
            >
              <span>{t.symbol}</span>
              <span>{t.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Canvas and Palette Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left / Top: Coloring Canvas */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col items-center justify-center text-center space-y-6 min-h-[380px] relative overflow-hidden">
          
          <div className="absolute top-4 right-4 bg-amber-50 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-amber-800 dark:text-amber-300">
            {selectedTemplate.title}
          </div>

          <div className="w-32 h-32 rounded-3xl bg-amber-50 dark:bg-slate-800 border-2 border-dashed border-amber-300 dark:border-slate-700 flex items-center justify-center text-6xl shadow-inner transform hover:scale-105 transition-transform">
            {selectedTemplate.symbol}
          </div>

          <div className="space-y-2 max-w-md">
            <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
              {selectedTemplate.description}
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 font-bold">
              اضغط على الأجزاء أدناه لتلوينها باللون النشط!
            </p>
          </div>

          {/* Interactive blocks to paint */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <button
                key={idx}
                onClick={() => handlePaintPart(idx)}
                style={{ backgroundColor: paintedElements[idx] || undefined }}
                className={`h-16 rounded-2xl border-2 border-dashed border-amber-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                  paintedElements[idx] ? 'border-solid text-white font-black shadow-md' : 'bg-amber-50/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-amber-100'
                }`}
              >
                {paintedElements[idx] ? <Check className="w-5 h-5" /> : `جزء ${idx + 1}`}
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>إعادة تعيين الألوان</span>
            </button>

            <button
              onClick={() => setIsCompleted(true)}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md transition-transform transform hover:scale-105"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>حفظ وعرض اللوحة</span>
            </button>
          </div>

          {isCompleted && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 space-y-4 animate-in fade-in duration-200">
              <div className="w-20 h-20 rounded-full bg-amber-500 flex items-center justify-center text-4xl shadow-lg">
                🎨
              </div>
              <h3 className="text-2xl font-black">أحسنت يا فنان!</h3>
              <p className="text-xs text-amber-200 max-w-xs text-center">
                لقد أكملت تلوين لوحة قصة {selectedTemplate.title} بكل إبداع وجمال.
              </p>
              <button
                onClick={() => setIsCompleted(false)}
                className="px-6 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-md hover:bg-amber-50 transition-colors"
              >
                متابعة اللعب
              </button>
            </div>
          )}

        </div>

        {/* Right: Color Palette */}
        <div className="bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <Palette className="w-4 h-4 text-amber-600" />
              <span>اختر لوناً للتلوين:</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {selectedTemplate.colorPalette.map((col, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedColor(col)}
                  className={`h-14 rounded-2xl flex items-center justify-center border-2 transition-transform transform hover:scale-105 shadow-sm ${
                    selectedColor === col ? 'border-slate-900 dark:border-white ring-4 ring-amber-400/50 scale-105' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: col }}
                  aria-label={`لون ${col}`}
                >
                  {selectedColor === col && <Check className="w-5 h-5 text-white drop-shadow" />}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: selectedColor }}></span>
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200">اللون المختار حالياً</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              اختر اللون ثم اضغط على أجزاء اللوحة لتلوينها بأجمل الألوان.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
