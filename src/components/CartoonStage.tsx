import React from 'react';
import { SceneTheme } from '../data/prophetsData';
import { motion } from 'motion/react';

interface CartoonStageProps {
  prophetId: string;
  theme: SceneTheme;
  iconSymbol: string;
  isPlaying: boolean;
  multiVoice: boolean;
  activeSpeaker: 'Narrator' | 'Companion';
}

const SKY_GRADIENTS: Record<SceneTheme, string> = {
  garden: 'from-sky-400 via-teal-600 to-emerald-800',
  stars: 'from-indigo-950 via-purple-950 to-slate-900',
  ocean: 'from-sky-800 via-blue-900 to-cyan-950',
  desert: 'from-amber-500 via-orange-700 to-stone-900',
  mountains: 'from-slate-800 via-amber-900 to-stone-950',
  kaaba: 'from-indigo-950 via-amber-950 to-stone-950',
  palace: 'from-purple-900 via-indigo-900 to-amber-950',
  night: 'from-slate-950 via-indigo-950 to-slate-900',
  mosque: 'from-teal-900 via-emerald-950 to-slate-950',
};

const CartoonBird: React.FC<{ delay?: number; top: string; isPlaying: boolean; color?: string }> = ({
  delay = 0,
  top,
  isPlaying,
  color = '#ffffff',
}) => (
  <motion.svg
    viewBox="0 0 48 28"
    className="absolute w-10 h-6 pointer-events-none"
    style={{ top }}
    initial={{ x: '-15%', opacity: 0.9 }}
    animate={
      isPlaying
        ? { x: ['110vw', '-15vw'], y: [0, -14, 6, -10, 0] }
        : { x: '35vw', y: 0 }
    }
    transition={{ duration: 14, repeat: Infinity, delay, ease: 'linear' }}
  >
    <motion.path
      d="M4 16 Q14 4 24 14 Q34 4 44 16"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      animate={isPlaying ? { d: ['M4 16 Q14 4 24 14 Q34 4 44 16', 'M4 10 Q14 20 24 14 Q34 20 44 10', 'M4 16 Q14 4 24 14 Q34 4 44 16'] } : {}}
      transition={{ duration: 0.55, repeat: Infinity }}
    />
  </motion.svg>
);

const CartoonButterfly: React.FC<{ delay?: number; startX: string; startY: string; isPlaying: boolean; fill: string }> = ({
  delay = 0,
  startX,
  startY,
  isPlaying,
  fill,
}) => (
  <motion.svg
    viewBox="0 0 36 32"
    className="absolute w-7 h-7 pointer-events-none"
    style={{ left: startX, top: startY }}
    animate={
      isPlaying
        ? {
            x: [0, 45, -20, 30, 0],
            y: [0, -24, -10, -32, 0],
            rotate: [-6, 8, -4, 6, -6],
          }
        : {}
    }
    transition={{ duration: 7, repeat: Infinity, delay, ease: 'easeInOut' }}
  >
    <motion.ellipse
      cx="11"
      cy="14"
      rx="8"
      ry="10"
      fill={fill}
      animate={isPlaying ? { rx: [8, 4, 8] } : {}}
      transition={{ duration: 0.35, repeat: Infinity }}
    />
    <motion.ellipse
      cx="25"
      cy="14"
      rx="8"
      ry="10"
      fill={fill}
      animate={isPlaying ? { rx: [8, 4, 8] } : {}}
      transition={{ duration: 0.35, repeat: Infinity }}
    />
    <rect x="16.5" y="7" width="3" height="18" rx="1.5" fill="#1e293b" />
  </motion.svg>
);

export const CartoonStage: React.FC<CartoonStageProps> = ({
  prophetId,
  theme,
  iconSymbol,
  isPlaying,
  multiVoice,
  activeSpeaker,
}) => {
  const isNightSky = theme === 'stars' || theme === 'night' || theme === 'kaaba' || theme === 'mosque';

  return (
    <div className={`absolute inset-0 bg-gradient-to-b ${SKY_GRADIENTS[theme]} overflow-hidden select-none`}>
      {/* Twinkling Cartoon Stars */}
      {isNightSky && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(18)].map((_, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              className="absolute w-3.5 h-3.5 text-amber-200"
              style={{
                top: `${8 + ((i * 19) % 48)}%`,
                left: `${5 + ((i * 23) % 90)}%`,
              }}
              animate={
                isPlaying
                  ? { opacity: [0.25, 1, 0.25], scale: [0.75, 1.25, 0.75], rotate: [0, 25, 0] }
                  : { opacity: 0.7 }
              }
              transition={{ duration: 2.2 + (i % 3), repeat: Infinity, delay: i * 0.14 }}
            >
              <path
                fill="currentColor"
                d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.4 5.7 20.8 8 13.6l-6-4.4h7.6z"
              />
            </motion.svg>
          ))}
        </div>
      )}

      {/* Animated Sun or Crescent Moon */}
      <motion.div
        className="absolute top-6 left-8 pointer-events-none"
        animate={isPlaying ? { y: [0, -6, 0] } : {}}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {isNightSky ? (
          <div className="w-14 h-14 rounded-full bg-amber-200 shadow-[0_0_35px_rgba(253,230,138,0.55)] relative overflow-hidden">
            <div className="absolute -top-2 -right-2.5 w-11 h-11 rounded-full bg-indigo-950/90" />
          </div>
        ) : (
          <motion.div
            animate={isPlaying ? { rotate: 360 } : {}}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 rounded-full bg-amber-300 shadow-[0_0_45px_rgba(252,211,77,0.75)] flex items-center justify-center"
          >
            <div className="w-12 h-12 rounded-full bg-amber-200" />
          </motion.div>
        )}
      </motion.div>

      {/* Fluffy Animated Cartoon Clouds */}
      <motion.svg
        viewBox="0 0 140 60"
        className="absolute top-8 right-12 w-32 h-14 text-white/20 pointer-events-none"
        animate={isPlaying ? { x: [0, -45, 0] } : {}}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          fill="currentColor"
          d="M35 48h72a16 16 0 0 0 2-31.9A22 22 0 0 0 66 10a18 18 0 0 0-32 10A14 14 0 0 0 35 48z"
        />
      </motion.svg>

      {/* Flying Cartoon Birds */}
      <CartoonBird top="18%" delay={0} isPlaying={isPlaying} color="#fde68a" />
      <CartoonBird top="26%" delay={4} isPlaying={isPlaying} color="#ffffff" />

      {/* STORY-SPECIFIC ANIMATED CARTOON SCENERY */}

      {/* 1. Ocean Stories (Nuh Ark / Yunus Whale / Musa Parted Sea) */}
      {theme === 'ocean' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Rain streaks for Nuh */}
          {prophetId === 'nuh' &&
            [...Array(14)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-0.5 h-5 bg-sky-200/45 rounded-full"
                style={{ left: `${8 + i * 7}%`, top: '-10%' }}
                animate={isPlaying ? { y: ['0vh', '70vh'], opacity: [0, 0.8, 0] } : { opacity: 0 }}
                transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.12 }}
              />
            ))}

          {/* Animated Wooden Ark for Nuh */}
          {prophetId === 'nuh' && (
            <motion.svg
              viewBox="0 0 220 130"
              className="absolute bottom-16 left-1/2 -translate-x-1/2 w-52 sm:w-64 h-36 drop-shadow-2xl"
              animate={isPlaying ? { rotate: [-3, 3, -3], y: [0, -8, 0] } : {}}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Ark Hull */}
              <path d="M20 75 L200 75 L175 115 L45 115 Z" fill="#92400e" stroke="#fef3c7" strokeWidth="3" />
              {/* Cabin */}
              <rect x="65" y="42" width="90" height="33" rx="6" fill="#b45309" stroke="#fde68a" strokeWidth="2.5" />
              <path d="M55 42 L110 18 L165 42 Z" fill="#78350f" stroke="#fde68a" strokeWidth="2.5" />
              {/* Cabin windows */}
              <circle cx="88" cy="58" r="5" fill="#fef08a" />
              <circle cx="110" cy="58" r="5" fill="#fef08a" />
              <circle cx="132" cy="58" r="5" fill="#fef08a" />
            </motion.svg>
          )}

          {/* Animated Whale & Bubbles for Yunus */}
          {prophetId === 'yunus' && (
            <>
              <motion.svg
                viewBox="0 0 220 120"
                className="absolute bottom-16 left-1/2 -translate-x-1/2 w-52 sm:w-64 h-32 drop-shadow-2xl"
                animate={isPlaying ? { x: [-30, 30, -30], y: [0, -10, 0] } : {}}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path
                  d="M40 70 Q40 25 115 25 Q175 25 185 65 Q195 75 208 55 Q205 85 185 82 Q155 95 95 95 Q45 95 40 70 Z"
                  fill="#0284c7"
                  stroke="#bae6fd"
                  strokeWidth="3"
                />
                <circle cx="72" cy="58" r="5" fill="#0f172a" />
                <circle cx="73" cy="56" r="1.5" fill="#ffffff" />
                <path d="M52 75 Q70 84 88 76" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
              </motion.svg>
              {[0, 1, 2, 3].map((b) => (
                <motion.div
                  key={b}
                  className="absolute bottom-28 w-3 h-3 rounded-full border-2 border-sky-200/70"
                  style={{ left: `${42 + b * 5}%` }}
                  animate={isPlaying ? { y: [0, -65], opacity: [0.8, 0] } : { opacity: 0 }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: b * 0.4 }}
                />
              ))}
            </>
          )}

          {/* Parted Sea Walls for Musa */}
          {prophetId === 'musa' && (
            <div className="absolute bottom-10 inset-x-0 flex items-end justify-between px-4 sm:px-10 h-44">
              <motion.div
                animate={isPlaying ? { scaleY: [0.95, 1.05, 0.95] } : {}}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="w-[34%] h-36 rounded-tr-[48px] bg-gradient-to-t from-blue-600/85 to-cyan-400/75 border-t-4 border-sky-200 shadow-lg"
              />
              <div className="w-[26%] h-6 rounded-t-xl bg-amber-300/60" />
              <motion.div
                animate={isPlaying ? { scaleY: [1.05, 0.95, 1.05] } : {}}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="w-[34%] h-36 rounded-tl-[48px] bg-gradient-to-t from-blue-600/85 to-cyan-400/75 border-t-4 border-sky-200 shadow-lg"
              />
            </div>
          )}

          {/* Rolling Sea Waves */}
          <svg viewBox="0 0 800 180" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28">
            <motion.path
              d="M0,70 Q100,30 200,70 T400,70 T600,70 T800,70 L800,180 L0,180 Z"
              fill="rgba(14,165,233,0.45)"
              animate={isPlaying ? { x: [0, -30, 0] } : {}}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M0,105 Q120,70 240,105 T480,105 T720,105 T800,105 L800,180 L0,180 Z"
              fill="rgba(2,132,199,0.7)"
              animate={isPlaying ? { x: [0, 25, 0] } : {}}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        </div>
      )}

      {/* 2. Kaaba & Mosque Sacred Architecture */}
      {(theme === 'kaaba' || theme === 'mosque') && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center items-end pointer-events-none">
          {theme === 'kaaba' ? (
            <motion.svg
              viewBox="0 0 320 180"
              className="w-72 sm:w-80 h-44 drop-shadow-2xl"
              animate={isPlaying ? { scale: [1, 1.02, 1] } : {}}
              transition={{ duration: 5, repeat: Infinity }}
            >
              <rect x="0" y="145" width="320" height="35" fill="#78350f" opacity="0.45" />
              {/* Kaaba */}
              <rect x="105" y="45" width="110" height="105" rx="4" fill="#111827" stroke="#fbbf24" strokeWidth="2.5" />
              {/* Golden Kiswa Band */}
              <rect x="105" y="65" width="110" height="14" fill="#f59e0b" />
              {/* Golden Door */}
              <rect x="148" y="95" width="24" height="36" rx="2" fill="#d97706" stroke="#fde68a" strokeWidth="2" />
              {/* Palm Trees on Sides */}
              <path d="M55 150 Q50 110 58 82" stroke="#78350f" strokeWidth="7" fill="none" />
              <path d="M58 82 Q30 70 25 92 M58 82 Q82 70 88 90 M58 82 Q55 58 42 64" stroke="#10b981" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M265 150 Q270 110 262 82" stroke="#78350f" strokeWidth="7" fill="none" />
              <path d="M262 82 Q238 70 232 90 M262 82 Q290 70 295 92 M262 82 Q265 58 278 64" stroke="#10b981" strokeWidth="5" fill="none" strokeLinecap="round" />
            </motion.svg>
          ) : (
            <svg viewBox="0 0 380 180" className="w-80 sm:w-96 h-44 drop-shadow-2xl">
              <rect x="0" y="150" width="380" height="30" fill="#064e3b" opacity="0.6" />
              {/* Minarets */}
              <rect x="55" y="35" width="18" height="120" fill="#fef3c7" />
              <polygon points="52,35 64,12 76,35" fill="#f59e0b" />
              <rect x="307" y="35" width="18" height="120" fill="#fef3c7" />
              <polygon points="304,35 316,12 328,35" fill="#f59e0b" />
              {/* Central Dome */}
              <path d="M125 95 Q190 15 255 95 Z" fill="#10b981" stroke="#fde68a" strokeWidth="3" />
              <rect x="105" y="95" width="170" height="60" rx="6" fill="#fef3c7" />
              {/* Arches */}
              <path d="M135 155 L135 122 Q150 108 165 122 L165 155 Z" fill="#047857" />
              <path d="M175 155 L175 115 Q190 100 205 115 L205 155 Z" fill="#065f46" />
              <path d="M215 155 L215 122 Q230 108 245 122 L245 155 Z" fill="#047857" />
            </svg>
          )}
        </div>
      )}

      {/* 3. Lush Animated Garden (Butterflies, Trees, Flowing Stream) */}
      {theme === 'garden' && (
        <div className="absolute inset-0 pointer-events-none">
          <CartoonButterfly delay={0} startX="20%" startY="35%" isPlaying={isPlaying} fill="#f472b6" />
          <CartoonButterfly delay={1.8} startX="70%" startY="28%" isPlaying={isPlaying} fill="#fbbf24" />
          <CartoonButterfly delay={3.1} startX="48%" startY="42%" isPlaying={isPlaying} fill="#38bdf8" />

          <svg viewBox="0 0 800 220" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-36">
            <path d="M0,220 Q200,115 440,165 T800,135 L800,220 Z" fill="#059669" />
            <path d="M0,220 Q280,150 560,185 T800,160 L800,220 Z" fill="#10b981" />
            {/* Flowing Sparkling River */}
            <motion.path
              d="M320,220 Q390,175 450,155 Q490,175 440,220 Z"
              fill="#38bdf8"
              animate={isPlaying ? { opacity: [0.75, 1, 0.75] } : {}}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            {/* Cartoon Fruit Trees */}
            <rect x="85" y="95" width="16" height="65" fill="#78350f" />
            <circle cx="93" cy="82" r="38" fill="#15803d" />
            <circle cx="80" cy="75" r="5" fill="#f59e0b" />
            <circle cx="105" cy="86" r="5" fill="#ef4444" />

            <rect x="680" y="90" width="18" height="70" fill="#78350f" />
            <circle cx="689" cy="78" r="42" fill="#166534" />
            <circle cx="675" cy="72" r="5" fill="#fbbf24" />
            <circle cx="702" cy="82" r="5" fill="#fbbf24" />
          </svg>
        </div>
      )}

      {/* 4. Palace, Desert, Mountains, Stars, Night Landmarks */}
      {(theme === 'palace' || theme === 'desert' || theme === 'mountains' || theme === 'stars' || theme === 'night') && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Yusuf 11 Stars Orbit */}
          {prophetId === 'yusuf' && (
            <div className="absolute inset-x-0 top-10 flex justify-center">
              <div className="flex gap-2.5 flex-wrap justify-center max-w-xs">
                {[...Array(11)].map((_, idx) => (
                  <motion.span
                    key={idx}
                    className="text-amber-300 text-base sm:text-lg drop-shadow"
                    animate={isPlaying ? { scale: [0.9, 1.3, 0.9], opacity: [0.6, 1, 0.6] } : {}}
                    transition={{ duration: 2, repeat: Infinity, delay: idx * 0.12 }}
                  >
                    ★
                  </motion.span>
                ))}
              </div>
            </div>
          )}

          {/* Mountains / Dunes / Palace SVG */}
          <svg viewBox="0 0 800 220" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-36">
            {theme === 'palace' ? (
              <>
                <rect x="0" y="170" width="800" height="50" fill="#4c1d95" opacity="0.65" />
                <rect x="260" y="90" width="280" height="85" rx="8" fill="#fef3c7" opacity="0.9" />
                <path d="M340 90 Q400 25 460 90 Z" fill="#f59e0b" />
                <path d="M295 175 L295 125 Q320 105 345 125 L345 175 Z" fill="#7c3aed" />
                <path d="M375 175 L375 120 Q400 100 425 120 L425 175 Z" fill="#6d28d9" />
                <path d="M455 175 L455 125 Q480 105 505 125 L505 175 Z" fill="#7c3aed" />
              </>
            ) : (
              <>
                <path d="M0,220 L0,130 L170,55 L340,145 L520,45 L700,130 L800,85 L800,220 Z" fill="rgba(0,0,0,0.3)" />
                <path d="M0,220 Q220,135 460,175 T800,150 L800,220 Z" fill="rgba(217,119,6,0.35)" />
              </>
            )}
          </svg>
        </div>
      )}

      {/* Central Story Symbol Emblem */}
      <div className="absolute inset-x-0 top-12 sm:top-14 flex justify-center pointer-events-none">
        <motion.div
          animate={isPlaying ? { y: [0, -8, 0], scale: [1, 1.05, 1] } : { y: 0, scale: 1 }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-14 h-14 sm:w-18 sm:h-18 rounded-3xl bg-white/15 backdrop-blur-md border border-white/25 shadow-2xl flex items-center justify-center text-3xl sm:text-4xl"
        >
          {iconSymbol}
        </motion.div>
      </div>
    </div>
  );
};

interface CartoonCharactersBarProps {
  isPlaying: boolean;
  multiVoice: boolean;
  activeSpeaker: 'Narrator' | 'Companion';
}

export const CartoonCharactersBar: React.FC<CartoonCharactersBarProps> = ({
  isPlaying,
  multiVoice,
  activeSpeaker,
}) => (
  <div className="flex items-end justify-between gap-2 sm:gap-4 px-1 sm:px-3 pointer-events-none">
    {/* Storyteller Cartoon Character */}
    <motion.div
      animate={
        isPlaying && activeSpeaker === 'Narrator'
          ? { y: [0, -7, 0], scale: [1, 1.06, 1] }
          : { y: 0, scale: 0.96, opacity: 0.9 }
      }
      transition={{ duration: 0.85, repeat: isPlaying && activeSpeaker === 'Narrator' ? Infinity : 0 }}
      className={`flex items-center gap-2 sm:gap-2.5 backdrop-blur-md border rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-white shadow-xl transition-colors ${
        isPlaying && activeSpeaker === 'Narrator'
          ? 'bg-amber-950/85 border-amber-300 ring-2 ring-amber-400/50'
          : 'bg-black/65 border-amber-300/35'
      }`}
    >
      <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 p-0.5 shadow-inner shrink-0">
        <svg viewBox="0 0 64 64" className="w-full h-full rounded-full bg-amber-100">
          {/* Shoulders / Robe */}
          <path d="M12 64 C12 48 52 48 52 64 Z" fill="#b45309" />
          {/* Face */}
          <circle cx="32" cy="34" r="14" fill="#fcd39d" />
          {/* White Beard */}
          <path d="M20 38 Q32 54 44 38 L41 48 Q32 55 23 48 Z" fill="#f8fafc" />
          {/* Eyes */}
          <circle cx="27" cy="31" r="2" fill="#1e293b" />
          <circle cx="37" cy="31" r="2" fill="#1e293b" />
          {/* Smiling / Speaking Mouth */}
          <motion.ellipse
            cx="32"
            cy="39"
            rx="3"
            ry="1.8"
            fill="#991b1b"
            animate={isPlaying && activeSpeaker === 'Narrator' ? { ry: [1.5, 3.2, 1.5] } : { ry: 1.5 }}
            transition={{ duration: 0.3, repeat: Infinity }}
          />
          {/* Turban */}
          <path d="M16 26 Q32 10 48 26 Q48 20 32 18 Q16 20 16 26 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
          <ellipse cx="32" cy="21" rx="14" ry="7" fill="#ffffff" stroke="#fbbf24" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="text-right">
        <p className="text-[11px] sm:text-xs font-extrabold text-amber-200">الراوي الحكيم</p>
        <div className="flex items-center gap-1.5">
          <p className="text-[10px] text-white/90">
            {isPlaying && activeSpeaker === 'Narrator' ? 'يتحدث الآن' : 'صوت الحكواتي'}
          </p>
          {isPlaying && activeSpeaker === 'Narrator' && (
            <span className="flex items-end gap-0.5 h-2.5">
              <motion.span animate={{ height: ['4px', '10px', '4px'] }} transition={{ duration: 0.45, repeat: Infinity }} className="w-0.5 bg-amber-300 rounded-full" />
              <motion.span animate={{ height: ['8px', '3px', '8px'] }} transition={{ duration: 0.45, repeat: Infinity, delay: 0.1 }} className="w-0.5 bg-amber-300 rounded-full" />
              <motion.span animate={{ height: ['4px', '9px', '4px'] }} transition={{ duration: 0.45, repeat: Infinity, delay: 0.2 }} className="w-0.5 bg-amber-300 rounded-full" />
            </span>
          )}
        </div>
      </div>
    </motion.div>

    {/* Child Companion Cartoon Character (visible when Multi-Voice is active) */}
    {multiVoice && (
      <motion.div
        animate={
          isPlaying && activeSpeaker === 'Companion'
            ? { y: [0, -7, 0], scale: [1, 1.06, 1] }
            : { y: 0, scale: 0.96, opacity: 0.9 }
        }
        transition={{ duration: 0.85, repeat: isPlaying && activeSpeaker === 'Companion' ? Infinity : 0 }}
        className={`flex items-center gap-2 sm:gap-2.5 backdrop-blur-md border rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-white shadow-xl transition-colors ${
          isPlaying && activeSpeaker === 'Companion'
            ? 'bg-sky-950/85 border-sky-300 ring-2 ring-sky-400/50'
            : 'bg-black/65 border-sky-300/35'
        }`}
      >
        <div className="text-left">
          <p className="text-[11px] sm:text-xs font-extrabold text-sky-200">الطفل علي</p>
          <div className="flex items-center justify-end gap-1.5">
            {isPlaying && activeSpeaker === 'Companion' && (
              <span className="flex items-end gap-0.5 h-2.5">
                <motion.span animate={{ height: ['4px', '10px', '4px'] }} transition={{ duration: 0.45, repeat: Infinity }} className="w-0.5 bg-sky-300 rounded-full" />
                <motion.span animate={{ height: ['8px', '3px', '8px'] }} transition={{ duration: 0.45, repeat: Infinity, delay: 0.1 }} className="w-0.5 bg-sky-300 rounded-full" />
                <motion.span animate={{ height: ['4px', '9px', '4px'] }} transition={{ duration: 0.45, repeat: Infinity, delay: 0.2 }} className="w-0.5 bg-sky-300 rounded-full" />
              </span>
            )}
            <p className="text-[10px] text-white/90">
              {isPlaying && activeSpeaker === 'Companion' ? 'يتفاعل الآن' : 'صوت تفاعلي'}
            </p>
          </div>
        </div>
        <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-sky-300 to-sky-500 p-0.5 shadow-inner shrink-0">
          <svg viewBox="0 0 64 64" className="w-full h-full rounded-full bg-sky-100">
            {/* Shirt */}
            <path d="M14 64 C14 49 50 49 50 64 Z" fill="#0284c7" />
            {/* Hair */}
            <circle cx="32" cy="30" r="15" fill="#1e293b" />
            {/* Face */}
            <circle cx="32" cy="35" r="13" fill="#fde0b8" />
            {/* Kufi Cap */}
            <path d="M19 27 Q32 16 45 27 Z" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Eyes */}
            <circle cx="27" cy="34" r="2.2" fill="#0f172a" />
            <circle cx="37" cy="34" r="2.2" fill="#0f172a" />
            <circle cx="27.7" cy="33.2" r="0.7" fill="#ffffff" />
            <circle cx="37.7" cy="33.2" r="0.7" fill="#ffffff" />
            {/* Rosy Cheeks */}
            <circle cx="23" cy="38" r="2.2" fill="#fca5a5" opacity="0.65" />
            <circle cx="41" cy="38" r="2.2" fill="#fca5a5" opacity="0.65" />
            {/* Mouth */}
            <motion.ellipse
              cx="32"
              cy="41"
              rx="2.8"
              ry="1.6"
              fill="#b91c1c"
              animate={isPlaying && activeSpeaker === 'Companion' ? { ry: [1.5, 3, 1.5] } : { ry: 1.5 }}
              transition={{ duration: 0.28, repeat: Infinity }}
            />
          </svg>
        </div>
      </motion.div>
    )}
  </div>
);

