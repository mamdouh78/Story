import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Prophet, SceneTheme } from '../data/prophetsData';
import { CartoonStage, CartoonCharactersBar } from './CartoonStage';
import { apiUrl } from '../utils/apiUrl';
import { getCuratedVideos } from '../data/prophetVideos';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipForward,
  SkipBack,
  Maximize2,
  Minimize2,
  RotateCcw,
  ExternalLink,
  Film,
  Sparkles,
  Loader2,
  Tv,
  AlertCircle,
  Users,
  Mic,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StoryVideoPlayerProps {
  prophet: Prophet;
}

interface YouTubeVideoItem {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
}

interface DialogueLine {
  speaker: 'Narrator' | 'Companion';
  label: string;
  text: string;
}

interface CachedAudioScene {
  audioUrl: string;
  script: DialogueLine[];
}

interface FreeSegmentAudio extends DialogueLine {
  audioUrl: string;
}

const moduleAudioCache = new Map<string, CachedAudioScene>();
const inFlightTtsRequests = new Map<string, Promise<CachedAudioScene>>();
const moduleFreeAudioCache = new Map<string, FreeSegmentAudio[]>();
const inFlightFreeRequests = new Map<string, Promise<FreeSegmentAudio[]>>();
const MAX_CACHED_SCENES = 30;

type VideoSourceMode = 'theater' | 'youtube';
type AudioEngineMode = 'free' | 'gemini';
type YouTubeStyle = 'clay' | 'cartoon' | 'drama';
type VoiceOption = 'Charon' | 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr';

const VOICE_OPTIONS: Array<{ id: VoiceOption; label: string }> = [
  { id: 'Charon', label: 'الراوي الحكيم (صوت وقور)' },
  { id: 'Kore', label: 'المعلمة الحنونة (صوت دافئ)' },
  { id: 'Puck', label: 'الحكواتي المشوق (صوت حيوي)' },
  { id: 'Fenrir', label: 'الراوي الجهوري (صوت ملحمي)' },
  { id: 'Zephyr', label: 'صوت لطيف هادئ للأطفال' },
];

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function stripArabicDiacritics(word: string): string {
  return word.replace(/[\u064B-\u065F\u0670]/g, '');
}

function scoreArabicVoice(voice: SpeechSynthesisVoice, preferFemale: boolean): number {
  const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang.startsWith('ar')) score += 100;
  if (/natural|neural|online|wavenet|enhanced|premium|siri/.test(name)) score += 60;
  if (/google/.test(name)) score += 45;
  if (/microsoft/.test(name)) score += 35;

  const looksFemale = /salma|zariyah|laila|mariam|hoda|amina|fatima|rana|noura|amal|jamila|layla|female|woman|أنثى/.test(
    name
  );
  const looksMale = /hamed|shakir|maged|tarik|naayf|omar|bassel|tariq|majed|male|man|ذكر/.test(name);

  if (preferFemale && looksFemale) score += 25;
  if (!preferFemale && looksMale) score += 25;
  if (lang === 'ar-eg' || lang === 'ar-sa') score += 10;

  return score;
}

function pickBestArabicVoices(
  voices: SpeechSynthesisVoice[],
  selectedVoice: VoiceOption
): { narratorVoice: SpeechSynthesisVoice | null; aliVoice: SpeechSynthesisVoice | null } {
  // Never assign a non-Arabic voice (like en-US) to Arabic text, as that causes silent output
  const arabicVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (arabicVoices.length === 0) return { narratorVoice: null, aliVoice: null };

  const preferFemale = selectedVoice === 'Kore' || selectedVoice === 'Zephyr';
  const sortedForNarrator = [...arabicVoices].sort(
    (a, b) => scoreArabicVoice(b, preferFemale) - scoreArabicVoice(a, preferFemale)
  );
  const narratorVoice = sortedForNarrator[0] || null;

  const distinctCandidates = arabicVoices.filter((v) => v.voiceURI !== narratorVoice?.voiceURI);
  const aliPool = distinctCandidates.length > 0 ? distinctCandidates : arabicVoices;
  const sortedForAli = [...aliPool].sort((a, b) => scoreArabicVoice(b, false) - scoreArabicVoice(a, false));
  const aliVoice = sortedForAli[0] || narratorVoice;

  return { narratorVoice, aliVoice };
}

function getPersonaRateMultiplier(speaker: 'Narrator' | 'Companion', selectedVoice: VoiceOption): number {
  if (speaker === 'Companion') return 1.15;
  switch (selectedVoice) {
    case 'Fenrir':
      return 0.92;
    case 'Charon':
      return 0.96;
    case 'Kore':
      return 1.04;
    case 'Zephyr':
      return 1.07;
    default:
      return 1.0;
  }
}

function applySegmentPlaybackRate(
  audio: HTMLAudioElement,
  speaker: 'Narrator' | 'Companion',
  selectedVoice: VoiceOption,
  userRate: number
) {
  const targetRate = Math.max(0.7, Math.min(1.5, getPersonaRateMultiplier(speaker, selectedVoice) * userRate));
  const preserve = speaker === 'Narrator' && selectedVoice === 'Puck';
  audio.preservesPitch = preserve;
  (audio as any).webkitPreservesPitch = preserve;
  (audio as any).mozPreservesPitch = preserve;
  audio.playbackRate = targetRate;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const byteChars = atob(base64);
  const byteNumbers = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([byteNumbers], { type: mimeType });
  return URL.createObjectURL(blob);
}

function splitSentenceIntoTtsChunks(text: string, maxLen = 160): string[] {
  if (text.length <= maxLen) return [text];
  const parts = text.split(/(?<=[،.؟!:])\s+/).filter(Boolean);
  const result: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).trim().length > maxLen) {
      if (cur) result.push(cur.trim());
      cur = p;
    } else {
      cur = (cur + ' ' + p).trim();
    }
  }
  if (cur) result.push(cur.trim());
  return result.length > 0 ? result : [text.slice(0, maxLen)];
}

function getDirectGoogleTtsUrl(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(clean)}`;
}

interface DirectPlayableChunk {
  lineIndex: number;
  speaker: 'Narrator' | 'Companion';
  label: string;
  chunkText: string;
  audioUrl: string;
}

function buildClientDialogue(prophet: Prophet, chapterIndex: number, isMulti: boolean): DialogueLine[] {
  const ch = prophet.chapters[chapterIndex];
  const moralLesson = prophet.moralLessons[chapterIndex] || prophet.moralLessons[0] || '';

  if (!isMulti) {
    return [
      {
        speaker: 'Narrator',
        label: 'الراوي',
        text: `${ch.title}. في قصة نبي الله ${prophet.name}، ${prophet.title}. ${ch.text} وقد ورد ذكر هذه القصة في ${prophet.quranSurah}.${moralLesson ? ` والدرس المستفاد: ${moralLesson}` : ''}`,
      },
    ];
  }

  const sentences = ch.text
    .split(/(?<=[.؟!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const firstPart = sentences.length >= 2 ? sentences.slice(0, Math.ceil(sentences.length / 2)).join(' ') : ch.text;
  const secondPart = sentences.length >= 2 ? sentences.slice(Math.ceil(sentences.length / 2)).join(' ') : '';

  const aliQuestions = [
    `ما أعظم هذا يا عمي! وماذا حدث بعد ذلك في قصة ${prophet.name}؟`,
    `سبحان الله! وكيف كانت العبرة من هذا الموقف يا عمي؟`,
    `يا لها من قصة مشوقة! أخبرني بالمزيد عن نبي الله ${prophet.name}!`,
    `ما أجمل صبره وإيمانه! وما الدرس الذي نتعلمه يا عمي؟`,
  ];

  return [
    {
      speaker: 'Narrator',
      label: 'الراوي',
      text: `يا علي، في مشهد ${ch.title} من قصة ${prophet.name}: ${firstPart}`,
    },
    {
      speaker: 'Companion',
      label: 'الطفل علي',
      text: aliQuestions[chapterIndex % aliQuestions.length],
    },
    {
      speaker: 'Narrator',
      label: 'الراوي',
      text: `${secondPart ? `${secondPart} ` : ''}وقد ذُكرت قصته في ${prophet.quranSurah}.${moralLesson ? ` والدرس لنا يا علي: ${moralLesson}` : ''}`.trim(),
    },
  ];
}

function computeSpeechCursor(script: DialogueLine[], ratio: number): { lineIndex: number; wordIndex: number } {
  if (!script.length) return { lineIndex: 0, wordIndex: -1 };
  const clampedRatio = Math.max(0, Math.min(1, ratio));

  const lineStats = script.map((line) => {
    const words = line.text.trim().split(/\s+/).filter(Boolean);
    const wordWeights = words.map((w) => Math.max(2, stripArabicDiacritics(w).length) + 1.3);
    const spokenWeight = wordWeights.reduce((sum, w) => sum + w, 0) || 1;
    const totalWeight = spokenWeight + 3.0;
    return { wordWeights, spokenWeight, totalWeight };
  });

  const grandTotal = lineStats.reduce((sum, l) => sum + l.totalWeight, 0) || 1;
  let cursor = clampedRatio * grandTotal;

  for (let i = 0; i < lineStats.length; i++) {
    const line = lineStats[i];
    if (cursor <= line.totalWeight || i === lineStats.length - 1) {
      let wordCursor = Math.min(cursor, line.spokenWeight);
      for (let w = 0; w < line.wordWeights.length; w++) {
        wordCursor -= line.wordWeights[w];
        if (wordCursor <= 0 || w === line.wordWeights.length - 1) {
          return { lineIndex: i, wordIndex: w };
        }
      }
      return { lineIndex: i, wordIndex: 0 };
    }
    cursor -= line.totalWeight;
  }

  return { lineIndex: 0, wordIndex: 0 };
}

export const StoryVideoPlayer: React.FC<StoryVideoPlayerProps> = ({ prophet }) => {
  const [sourceMode, setSourceMode] = useState<VideoSourceMode>('theater');

  // YouTube Video State with instant curated fallbacks
  const [youtubeStyle, setYoutubeStyle] = useState<YouTubeStyle>('clay');
  const [videos, setVideos] = useState<YouTubeVideoItem[]>(() =>
    getCuratedVideos(prophet.id, 'clay')
  );
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideoItem | null>(() => {
    const list = getCuratedVideos(prophet.id, 'clay');
    return list[0] || null;
  });
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [failedThumbnails, setFailedThumbnails] = useState<Record<string, boolean>>({});

  // Theater Cartoon & Audio Engine State (free unlimited MP3 voice by default)
  const [audioEngineMode, setAudioEngineMode] = useState<AudioEngineMode>('free');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isQuotaLimit, setIsQuotaLimit] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1 | 1.15>(1);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>('Charon');
  const [multiVoice, setMultiVoice] = useState(true);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [activeScript, setActiveScript] = useState<DialogueLine[]>([]);
  const [activeLineIndex, setActiveLineIndex] = useState(0);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const freeSegmentsRef = useRef<FreeSegmentAudio[]>([]);
  const freeSegIndexRef = useRef(0);
  const availableVoicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const audioUnlockedRef = useRef(false);
  const isMutedRef = useRef(isMuted);
  const playbackRateRef = useRef(playbackRate);
  const selectedVoiceRef = useRef(selectedVoice);
  const activeFetchIdRef = useRef(0);

  const currentChapter = prophet.chapters[sceneIndex];
  const totalScenes = prophet.chapters.length;

  // Immediate curated episodes + optional background merge for YouTube mode
  useEffect(() => {
    const curated = getCuratedVideos(prophet.id, youtubeStyle);
    setVideos(curated);
    setSelectedVideo(curated[0] || null);
    setVideoError(null);

    let cancelled = false;

    async function loadExtraYoutubeVideos() {
      try {
        const res = await fetch(
          apiUrl(`/api/youtube-stories?prophet=${encodeURIComponent(prophet.name)}&style=${youtubeStyle}`)
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.videos) && data.videos.length > 0) {
          const seen = new Set(curated.map((v) => v.videoId));
          const extras = data.videos.filter((v: any) => v.videoId && !seen.has(v.videoId));
          if (extras.length > 0) {
            setVideos([...curated, ...extras]);
          }
        }
      } catch {
        // Retain curated episodes without error
      }
    }

    if (sourceMode === 'youtube') {
      loadExtraYoutubeVideos();
    }

    return () => {
      cancelled = true;
    };
  }, [prophet.id, prophet.name, youtubeStyle, sourceMode]);

  const unlockAudioElement = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioUnlockedRef.current) return;
    audio.src = SILENT_WAV_DATA_URI;
    audio.muted = isMutedRef.current;
    audio.play().catch(() => {});
    audioUnlockedRef.current = true;
  }, []);

  // Keep browser speech voices updated asynchronously (Chrome/Edge/Android load them lazily)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      availableVoicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  const stopDeviceSpeech = useCallback(() => {
    if (speechTimerRef.current !== null) {
      window.clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending)
    ) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopAudioElement = useCallback(() => {
    stopDeviceSpeech();
    freeSegmentsRef.current = [];
    freeSegIndexRef.current = 0;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = SILENT_WAV_DATA_URI;
    }
  }, [stopDeviceSpeech]);

  const fetchSceneAudio = useCallback(
    async (idx: number, voice: VoiceOption, isMulti: boolean): Promise<CachedAudioScene> => {
      const ch = prophet.chapters[idx];
      const cacheKey = `${prophet.id}:${idx}:${voice}:${isMulti ? 'multi-v4' : 'single-v4'}`;

      const existing = moduleAudioCache.get(cacheKey);
      if (existing) {
        return existing;
      }

      const pending = inFlightTtsRequests.get(cacheKey);
      if (pending) {
        return pending;
      }

      const moralLesson = prophet.moralLessons[idx] || prophet.moralLessons[0] || '';

      const requestPromise = (async (): Promise<CachedAudioScene> => {
        const res = await fetch(apiUrl('/api/tts/scene'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prophetId: prophet.id,
            prophetName: prophet.name,
            prophetTitle: prophet.title,
            quranSurah: prophet.quranSurah,
            moralLesson,
            chapterIndex: idx,
            chapterTitle: ch.title,
            chapterText: ch.text,
            voiceName: voice,
            multiVoice: isMulti,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.audioBase64) {
          const err: any = new Error(data.error || 'تعذر توليد الصوت الحقيقي لهذا المشهد.');
          err.quotaExceeded = Boolean(data.quotaExceeded || res.status === 429);
          throw err;
        }

        const byteChars = atob(data.audioBase64);
        const byteNumbers = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteNumbers[i] = byteChars.charCodeAt(i);
        }
        const blob = new Blob([byteNumbers], { type: data.mimeType || 'audio/wav' });
        const entry: CachedAudioScene = {
          audioUrl: URL.createObjectURL(blob),
          script:
            Array.isArray(data.script) && data.script.length > 0
              ? data.script
              : [{ speaker: 'Narrator', label: 'الراوي', text: ch.text }],
        };

        if (moduleAudioCache.size >= MAX_CACHED_SCENES) {
          const oldestKey = moduleAudioCache.keys().next().value;
          if (oldestKey) {
            const oldest = moduleAudioCache.get(oldestKey);
            if (oldest) URL.revokeObjectURL(oldest.audioUrl);
            moduleAudioCache.delete(oldestKey);
          }
        }
        moduleAudioCache.set(cacheKey, entry);
        return entry;
      })();

      inFlightTtsRequests.set(cacheKey, requestPromise);
      try {
        return await requestPromise;
      } finally {
        inFlightTtsRequests.delete(cacheKey);
      }
    },
    [prophet.chapters, prophet.id, prophet.moralLessons, prophet.name, prophet.quranSurah, prophet.title]
  );

  const fetchFreeSceneAudio = useCallback(
    async (idx: number, isMulti: boolean): Promise<FreeSegmentAudio[]> => {
      const ch = prophet.chapters[idx];
      const cacheKey = `${prophet.id}:${idx}:${isMulti ? 'multi-v4' : 'single-v4'}`;

      const existing = moduleFreeAudioCache.get(cacheKey);
      if (existing) {
        return existing;
      }

      const pending = inFlightFreeRequests.get(cacheKey);
      if (pending) {
        return pending;
      }

      const moralLesson = prophet.moralLessons[idx] || prophet.moralLessons[0] || '';

      const requestPromise = (async (): Promise<FreeSegmentAudio[]> => {
        const res = await fetch(apiUrl('/api/tts/free-scene'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prophetId: prophet.id,
            prophetName: prophet.name,
            prophetTitle: prophet.title,
            quranSurah: prophet.quranSurah,
            moralLesson,
            chapterIndex: idx,
            chapterTitle: ch.title,
            chapterText: ch.text,
            multiVoice: isMulti,
          }),
        });

        const data = await res.json();
        if (!res.ok || !Array.isArray(data.segments) || data.segments.length === 0) {
          throw new Error(data.error || 'تعذر تجهيز الصوت المجاني حالياً.');
        }

        const segments: FreeSegmentAudio[] = data.segments.map((seg: any) => ({
          speaker: seg.speaker === 'Companion' ? 'Companion' : 'Narrator',
          label: seg.label || (seg.speaker === 'Companion' ? 'الطفل علي' : 'الراوي'),
          text: seg.text || ch.text,
          audioUrl: base64ToBlobUrl(seg.audioBase64, seg.mimeType || 'audio/mpeg'),
        }));

        if (moduleFreeAudioCache.size >= MAX_CACHED_SCENES) {
          const oldestKey = moduleFreeAudioCache.keys().next().value;
          if (oldestKey) {
            const oldest = moduleFreeAudioCache.get(oldestKey);
            if (oldest) oldest.forEach((s) => URL.revokeObjectURL(s.audioUrl));
            moduleFreeAudioCache.delete(oldestKey);
          }
        }
        moduleFreeAudioCache.set(cacheKey, segments);
        return segments;
      })();

      inFlightFreeRequests.set(cacheKey, requestPromise);
      try {
        return await requestPromise;
      } finally {
        inFlightFreeRequests.delete(cacheKey);
      }
    },
    [prophet.chapters, prophet.id, prophet.moralLessons, prophet.name, prophet.quranSurah, prophet.title]
  );

  // Local Web Speech fallback (only used if server free MP3 endpoint is unreachable)
  const playDeviceSpeechScene = useCallback(
    (idx: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsLoadingAudio(false);
        setIsPlaying(false);
        setAudioError('تعذر تشغيل الصوت على هذا المتصفح. تأكد من الاتصال بالإنترنت أو تفعيل صوت الجهاز.');
        return;
      }

      const requestId = ++activeFetchIdRef.current;
      stopDeviceSpeech();
      setIsLoadingAudio(false);
      setAudioError(null);
      setIsQuotaLimit(false);
      setIsCompleted(false);
      setSceneProgress(0);

      const script = buildClientDialogue(prophet, idx, multiVoice);
      setActiveScript(script);

      const liveVoices = window.speechSynthesis.getVoices();
      const allVoices = liveVoices.length > 0 ? liveVoices : availableVoicesRef.current;
      const { narratorVoice, aliVoice } = pickBestArabicVoices(allVoices, selectedVoice);

      const speakLine = (lineIdx: number) => {
        if (requestId !== activeFetchIdRef.current) return;
        const line = script[lineIdx];
        if (!line) return;

        setActiveLineIndex(lineIdx);
        setActiveWordIndex(0);

        const words = line.text.trim().split(/\s+/).filter(Boolean);
        const wordCharStarts: number[] = [];
        let cursor = 0;
        for (const w of words) {
          const foundAt = line.text.indexOf(w, cursor);
          const pos = foundAt >= 0 ? foundAt : cursor;
          wordCharStarts.push(pos);
          cursor = pos + w.length;
        }

        const utterance = new SpeechSynthesisUtterance(line.text);
        const targetVoice = line.speaker === 'Companion' ? aliVoice : narratorVoice;
        if (targetVoice) {
          utterance.voice = targetVoice;
          utterance.lang = targetVoice.lang || 'ar-EG';
        } else {
          utterance.lang = 'ar-EG';
        }
        utterance.pitch = line.speaker === 'Companion' ? 1.46 : getPersonaRateMultiplier('Narrator', selectedVoice);
        utterance.rate = (line.speaker === 'Companion' ? 1.04 : 0.94) * playbackRateRef.current;
        utterance.volume = isMutedRef.current ? 0 : 1;

        let boundaryTriggered = false;
        const estimatedMs = Math.max(2500, (words.length / (2.3 * playbackRateRef.current)) * 1000);
        let lineStart = Date.now();

        utterance.onstart = () => {
          if (requestId !== activeFetchIdRef.current) return;
          lineStart = Date.now();
        };

        if (speechTimerRef.current !== null) {
          window.clearInterval(speechTimerRef.current);
        }
        speechTimerRef.current = window.setInterval(() => {
          if (requestId !== activeFetchIdRef.current) return;
          const elapsedRatio = Math.min(1, (Date.now() - lineStart) / estimatedMs);
          setSceneProgress(Math.min(100, Math.round(((lineIdx + elapsedRatio) / script.length) * 100)));
          if (!boundaryTriggered && words.length > 0) {
            setActiveWordIndex(Math.min(words.length - 1, Math.floor(elapsedRatio * words.length)));
          }
        }, 110);

        utterance.onboundary = (event) => {
          if (requestId !== activeFetchIdRef.current) return;
          if (typeof event.charIndex === 'number' && event.charIndex >= 0) {
            boundaryTriggered = true;
            let matchedWord = 0;
            for (let wi = 0; wi < wordCharStarts.length; wi++) {
              if (event.charIndex >= wordCharStarts[wi]) {
                matchedWord = wi;
              } else {
                break;
              }
            }
            setActiveWordIndex(matchedWord);
          }
        };

        utterance.onend = () => {
          if (speechTimerRef.current !== null) {
            window.clearInterval(speechTimerRef.current);
            speechTimerRef.current = null;
          }
          if (requestId !== activeFetchIdRef.current) return;
          if (lineIdx < script.length - 1) {
            speakLine(lineIdx + 1);
          } else if (idx < totalScenes - 1) {
            setSceneIndex(idx + 1);
            playDeviceSpeechScene(idx + 1);
          } else {
            setIsPlaying(false);
            setIsCompleted(true);
            setSceneProgress(100);
            setActiveWordIndex(-1);
          }
        };

        utterance.onerror = (event) => {
          if (speechTimerRef.current !== null) {
            window.clearInterval(speechTimerRef.current);
            speechTimerRef.current = null;
          }
          if (requestId !== activeFetchIdRef.current) return;
          if (event.error === 'interrupted' || event.error === 'canceled') return;
          setIsPlaying(false);
        };

        setIsPlaying(true);
        // Call speak synchronously inside user interaction so iOS/Android never block it
        window.speechSynthesis.speak(utterance);
      };

      speakLine(0);
    },
    [multiVoice, prophet, selectedVoice, stopDeviceSpeech, totalScenes]
  );

  // Direct Google Translate TTS Stream Player (zero backend dependencies, works on any network/APK)
  const playDirectGoogleTtsScene = useCallback(
    async (idx: number) => {
      const requestId = ++activeFetchIdRef.current;
      setIsLoadingAudio(false);
      setAudioError(null);
      setIsQuotaLimit(false);
      setIsCompleted(false);
      setSceneProgress(0);

      const script = buildClientDialogue(prophet, idx, multiVoice);
      setActiveScript(script);

      const playables: DirectPlayableChunk[] = [];
      script.forEach((line, lineIdx) => {
        const chunks = splitSentenceIntoTtsChunks(line.text, 160);
        chunks.forEach((chunk) => {
          playables.push({
            lineIndex: lineIdx,
            speaker: line.speaker,
            label: line.label,
            chunkText: chunk,
            audioUrl: getDirectGoogleTtsUrl(chunk),
          });
        });
      });

      if (playables.length === 0) return;

      const playChunk = async (chunkIdx: number) => {
        if (requestId !== activeFetchIdRef.current) return;
        const current = playables[chunkIdx];
        const audio = audioRef.current;
        if (!current || !audio) return;

        setActiveLineIndex(current.lineIndex);
        setActiveWordIndex(0);

        audio.pause();
        audio.src = current.audioUrl;
        audio.muted = isMutedRef.current;
        applySegmentPlaybackRate(audio, current.speaker, selectedVoiceRef.current, playbackRateRef.current);

        audio.onloadedmetadata = () => {
          if (audioRef.current) {
            applySegmentPlaybackRate(
              audioRef.current,
              current.speaker,
              selectedVoiceRef.current,
              playbackRateRef.current
            );
          }
        };

        audio.ontimeupdate = () => {
          if (!audio.duration || Number.isNaN(audio.duration)) return;
          const chunkRatio = audio.currentTime / audio.duration;
          const totalRatio = (chunkIdx + chunkRatio) / playables.length;
          setSceneProgress(Math.min(100, Math.round(totalRatio * 100)));
          const currentLine = script[current.lineIndex];
          if (currentLine) {
            const cursor = computeSpeechCursor([currentLine], chunkRatio);
            setActiveWordIndex(cursor.wordIndex);
          }
        };

        audio.onerror = () => {
          if (requestId !== activeFetchIdRef.current) return;
          // Device speech fallback if stream is blocked offline
          playDeviceSpeechScene(idx);
        };

        audio.onended = () => {
          if (requestId !== activeFetchIdRef.current) return;
          if (chunkIdx < playables.length - 1) {
            playChunk(chunkIdx + 1);
          } else if (idx < totalScenes - 1) {
            setSceneIndex(idx + 1);
            playDirectGoogleTtsScene(idx + 1);
          } else {
            setIsPlaying(false);
            setIsCompleted(true);
            setSceneProgress(100);
            setActiveWordIndex(-1);
          }
        };

        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          if (requestId !== activeFetchIdRef.current) return;
          playDeviceSpeechScene(idx);
        }
      };

      await playChunk(0);
    },
    [multiVoice, playDeviceSpeechScene, prophet, totalScenes]
  );

  // Free unlimited real MP3 player (/api/tts/free-scene) with instant direct fallback
  const playFreeSceneAudio = useCallback(
    async (idx: number) => {
      const requestId = ++activeFetchIdRef.current;
      setIsLoadingAudio(true);
      setAudioError(null);
      setIsQuotaLimit(false);
      setIsCompleted(false);
      setSceneProgress(0);
      setActiveLineIndex(0);
      setActiveWordIndex(-1);
      freeSegmentsRef.current = [];
      freeSegIndexRef.current = 0;

      try {
        const segments = await fetchFreeSceneAudio(idx, multiVoice);
        if (requestId !== activeFetchIdRef.current) return;

        freeSegmentsRef.current = segments;
        setActiveScript(segments.map(({ speaker, label, text }) => ({ speaker, label, text })));
        setIsLoadingAudio(false);

        const playSegment = async (segIdx: number) => {
          if (requestId !== activeFetchIdRef.current) return;
          const seg = segments[segIdx];
          const audio = audioRef.current;
          if (!seg || !audio) return;

          freeSegIndexRef.current = segIdx;
          setActiveLineIndex(segIdx);
          setActiveWordIndex(0);

          audio.pause();
          audio.src = seg.audioUrl;
          audio.muted = isMutedRef.current;
          applySegmentPlaybackRate(audio, seg.speaker, selectedVoiceRef.current, playbackRateRef.current);

          audio.onloadedmetadata = () => {
            if (audioRef.current) {
              applySegmentPlaybackRate(
                audioRef.current,
                seg.speaker,
                selectedVoiceRef.current,
                playbackRateRef.current
              );
            }
          };

          audio.ontimeupdate = () => {
            if (!audio.duration || Number.isNaN(audio.duration)) return;
            const segRatio = audio.currentTime / audio.duration;
            const totalRatio = (segIdx + segRatio) / segments.length;
            setSceneProgress(Math.min(100, Math.round(totalRatio * 100)));
            const cursor = computeSpeechCursor([seg], segRatio);
            setActiveWordIndex(cursor.wordIndex);
          };

          audio.onended = () => {
            if (requestId !== activeFetchIdRef.current) return;
            if (segIdx < segments.length - 1) {
              playSegment(segIdx + 1);
            } else if (idx < totalScenes - 1) {
              setSceneIndex(idx + 1);
              playFreeSceneAudio(idx + 1);
            } else {
              setIsPlaying(false);
              setIsCompleted(true);
              setSceneProgress(100);
              setActiveWordIndex(-1);
            }
          };

          await audio.play();
          setIsPlaying(true);
        };

        await playSegment(0);
      } catch {
        if (requestId !== activeFetchIdRef.current) return;
        // Direct stream fallback (instant, works anywhere without backend)
        await playDirectGoogleTtsScene(idx);
      }
    },
    [fetchFreeSceneAudio, multiVoice, playDirectGoogleTtsScene, totalScenes]
  );

  // Play current scene using selected audio engine
  const playSceneAudio = useCallback(
    async (idx: number, engineOverride?: AudioEngineMode) => {
      const mode = engineOverride || audioEngineMode;
      if (mode === 'free') {
        await playFreeSceneAudio(idx);
        return;
      }

      const requestId = ++activeFetchIdRef.current;
      setIsLoadingAudio(true);
      setAudioError(null);
      setIsQuotaLimit(false);
      setIsCompleted(false);
      setSceneProgress(0);
      setActiveLineIndex(0);
      setActiveWordIndex(-1);

      try {
        const sceneData = await fetchSceneAudio(idx, selectedVoice, multiVoice);
        if (requestId !== activeFetchIdRef.current) return;

        setActiveScript(sceneData.script);
        setIsLoadingAudio(false);

        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        audio.src = sceneData.audioUrl;
        audio.muted = isMutedRef.current;
        audio.preservesPitch = true;
        audio.playbackRate = playbackRateRef.current;

        audio.onloadedmetadata = () => {
          if (audioRef.current) {
            audioRef.current.preservesPitch = true;
            audioRef.current.playbackRate = playbackRateRef.current;
          }
        };

        audio.ontimeupdate = () => {
          if (!audio.duration || Number.isNaN(audio.duration)) return;
          const ratio = audio.currentTime / audio.duration;
          setSceneProgress(Math.min(100, Math.round(ratio * 100)));
          const cursor = computeSpeechCursor(sceneData.script, ratio);
          setActiveLineIndex(cursor.lineIndex);
          setActiveWordIndex(cursor.wordIndex);
        };

        audio.onended = () => {
          if (requestId !== activeFetchIdRef.current) return;
          if (idx < totalScenes - 1) {
            setSceneIndex(idx + 1);
            playSceneAudio(idx + 1, mode);
          } else {
            setIsPlaying(false);
            setIsCompleted(true);
            setSceneProgress(100);
            setActiveWordIndex(-1);
          }
        };

        await audio.play();
        setIsPlaying(true);
      } catch (err: any) {
        if (requestId !== activeFetchIdRef.current) return;
        setIsLoadingAudio(false);
        setIsPlaying(false);
        setIsQuotaLimit(Boolean(err?.quotaExceeded));
        setAudioError(err.message || 'حدث خطأ أثناء تشغيل الصوت الحقيقي.');
      }
    },
    [audioEngineMode, fetchSceneAudio, multiVoice, playFreeSceneAudio, selectedVoice, totalScenes]
  );

  // Smooth 30fps word-by-word cursor sync while playing HTML5 audio
  useEffect(() => {
    if (!isPlaying || activeScript.length === 0) return;
    let rafId = 0;

    const tick = () => {
      const audio = audioRef.current;
      if (audio && audio.duration && !Number.isNaN(audio.duration)) {
        if (audioEngineMode === 'free' && freeSegmentsRef.current.length > 0) {
          const segIdx = freeSegIndexRef.current;
          const seg = freeSegmentsRef.current[segIdx];
          if (seg) {
            const segRatio = audio.currentTime / audio.duration;
            const totalRatio = (segIdx + segRatio) / freeSegmentsRef.current.length;
            setSceneProgress(Math.min(100, Math.round(totalRatio * 100)));
            const cursor = computeSpeechCursor([seg], segRatio);
            setActiveLineIndex(segIdx);
            setActiveWordIndex(cursor.wordIndex);
          }
        } else if (audioEngineMode === 'gemini') {
          const ratio = audio.currentTime / audio.duration;
          setSceneProgress(Math.min(100, Math.round(ratio * 100)));
          const cursor = computeSpeechCursor(activeScript, ratio);
          setActiveLineIndex(cursor.lineIndex);
          setActiveWordIndex(cursor.wordIndex);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, audioEngineMode, activeScript]);

  // Sync mute, persona & playback rate live without restarting audio
  useEffect(() => {
    isMutedRef.current = isMuted;
    playbackRateRef.current = playbackRate;
    selectedVoiceRef.current = selectedVoice;
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      if (audioEngineMode === 'free' && freeSegmentsRef.current.length > 0) {
        const seg = freeSegmentsRef.current[freeSegIndexRef.current];
        if (seg) {
          applySegmentPlaybackRate(audioRef.current, seg.speaker, selectedVoice, playbackRate);
        }
      } else {
        audioRef.current.preservesPitch = true;
        audioRef.current.playbackRate = playbackRate;
      }
    }
  }, [isMuted, playbackRate, selectedVoice, audioEngineMode]);

  // Reset on prophet change & cleanup on unmount
  useEffect(() => {
    activeFetchIdRef.current++;
    stopAudioElement();
    setSceneIndex(0);
    setIsPlaying(false);
    setIsLoadingAudio(false);
    setAudioError(null);
    setIsQuotaLimit(false);
    setSceneProgress(0);
    setIsCompleted(false);
    setActiveScript([]);
    setActiveLineIndex(0);
    setActiveWordIndex(-1);

    return () => {
      activeFetchIdRef.current++;
      stopAudioElement();
    };
  }, [prophet.id, stopAudioElement]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleTogglePlay = async () => {
    if (isLoadingAudio) return;

    if (isPlaying) {
      stopDeviceSpeech();
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }

    if (isCompleted) {
      unlockAudioElement();
      setSceneIndex(0);
      await playSceneAudio(0);
      return;
    }

    // Resume paused HTML audio if it belongs to current scene
    if (
      audioRef.current &&
      audioRef.current.src &&
      !audioRef.current.src.startsWith('data:audio/wav') &&
      audioRef.current.currentTime > 0 &&
      !audioRef.current.ended
    ) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fallback to fresh play
      }
    }

    unlockAudioElement();
    await playSceneAudio(sceneIndex);
  };

  const handleSelectScene = (idx: number) => {
    activeFetchIdRef.current++;
    stopAudioElement();
    setIsLoadingAudio(false);
    setAudioError(null);
    setIsQuotaLimit(false);
    setSceneProgress(0);
    setIsCompleted(false);
    setActiveLineIndex(0);
    setActiveWordIndex(-1);
    setActiveScript([]);
    setSceneIndex(idx);
    if (isPlaying) {
      unlockAudioElement();
      playSceneAudio(idx);
    }
  };

  const handleVoiceOrModeChange = (nextVoice: VoiceOption, nextMulti: boolean) => {
    activeFetchIdRef.current++;
    stopAudioElement();
    setIsLoadingAudio(false);
    setIsPlaying(false);
    setAudioError(null);
    setIsQuotaLimit(false);
    setActiveWordIndex(-1);
    setActiveScript([]);
    setSelectedVoice(nextVoice);
    setMultiVoice(nextMulti);
  };

  const handleEngineChange = (nextEngine: AudioEngineMode, autoPlay = false) => {
    activeFetchIdRef.current++;
    stopAudioElement();
    freeSegmentsRef.current = [];
    freeSegIndexRef.current = 0;
    setIsLoadingAudio(false);
    setAudioError(null);
    setIsQuotaLimit(false);
    setActiveWordIndex(-1);
    setAudioEngineMode(nextEngine);
    if (autoPlay) {
      unlockAudioElement();
      playSceneAudio(sceneIndex, nextEngine);
    } else {
      setIsPlaying(false);
      setActiveScript([]);
    }
  };

  const handleToggleFullscreen = async () => {
    const el = playerContainerRef.current;
    if (!el) return;

    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          setIsFullscreen(true);
        } else {
          setIsFullscreen((prev) => !prev);
        }
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.15 : prev === 1.15 ? 0.85 : 1));
  };

  const sceneTheme: SceneTheme = currentChapter.sceneTheme || prophet.sceneTheme;
  const activeLine = activeScript[activeLineIndex];
  const activeSpeaker = activeLine?.speaker || 'Narrator';

  return (
    <div className="space-y-4">
      {/* Top Source Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setSourceMode('theater')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              sourceMode === 'theater'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>مسرح الرسوم المتحركة والأصوات الحقيقية</span>
          </button>

          <button
            onClick={() => {
              activeFetchIdRef.current++;
              stopAudioElement();
              setIsLoadingAudio(false);
              setIsPlaying(false);
              setSourceMode('youtube');
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              sourceMode === 'youtube'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>تمثيل وكرتون يوتيوب</span>
          </button>
        </div>
      </div>

      {sourceMode === 'youtube' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setYoutubeStyle('clay')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                youtubeStyle === 'clay'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-slate-300 border border-amber-200 dark:border-slate-700'
              }`}
            >
              مسلسل الصلصال للأطفال
            </button>
            <button
              onClick={() => setYoutubeStyle('cartoon')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                youtubeStyle === 'cartoon'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-slate-300 border border-amber-200 dark:border-slate-700'
              }`}
            >
              كرتون قصص الأنبياء
            </button>
            <button
              onClick={() => setYoutubeStyle('drama')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                youtubeStyle === 'drama'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-slate-300 border border-amber-200 dark:border-slate-700'
              }`}
            >
              تمثيل قصص القرآن (يحيى الفخراني)
            </button>
          </div>

          <div className="relative w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-950 shadow-2xl border border-slate-800 flex items-center justify-center">
            {isLoadingVideos ? (
              <div className="text-center text-white space-y-3 p-6">
                <Loader2 className="w-10 h-10 animate-spin text-amber-400 mx-auto" />
                <p className="text-sm font-bold">جاري البحث عن حلقات {prophet.name}...</p>
              </div>
            ) : selectedVideo ? (
              <iframe
                key={selectedVideo.videoId}
                src={`https://www.youtube.com/embed/${selectedVideo.videoId}?rel=0&playsinline=1&modestbranding=1`}
                title={selectedVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="text-center text-white space-y-3 p-6 max-w-md">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                <p className="text-sm font-bold">
                  {videoError || 'لم نتمكن من تحميل حلقات يوتيوب في هذه اللحظة.'}
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    onClick={() => setSourceMode('theater')}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                  >
                    تشغيل مسرح الرسوم المتحركة
                  </button>
                  <a
                    href={`https://www.youtube.com/results?search_query=قصص+الانبياء+بالصلصال+${encodeURIComponent(prophet.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>فتح في يوتيوب</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {selectedVideo && (
            <div className="bg-amber-50/70 dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                  {selectedVideo.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  القناة: {selectedVideo.channel} · المدة:{' '}
                  <span className="tabular-nums">{selectedVideo.duration}</span>
                </p>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${selectedVideo.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-slate-700 text-amber-800 dark:text-amber-300 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-amber-100 transition-colors"
              >
                <span>فتح الحلقة في يوتيوب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {videos.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-600" />
                <span>اختر حلقة أخرى لقصة {prophet.name} ({videos.length} حلقات متاحة):</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {videos.map((vid) => {
                  const isActive = selectedVideo?.videoId === vid.videoId;
                  return (
                    <button
                      key={vid.videoId}
                      onClick={() => setSelectedVideo(vid)}
                      className={`flex items-center gap-3 p-2.5 rounded-2xl border text-right transition-all ${
                        isActive
                          ? 'bg-amber-100/80 dark:bg-amber-950/40 border-amber-500 shadow-sm'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-amber-50/50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="relative w-24 aspect-video rounded-xl overflow-hidden bg-slate-800 shrink-0 flex items-center justify-center">
                        {!failedThumbnails[vid.videoId] ? (
                          <img
                            src={vid.thumbnail}
                            alt={vid.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbnails((prev) => ({ ...prev, [vid.videoId]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Film className="w-6 h-6 text-amber-300" />
                        )}
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold tabular-nums">
                          {vid.duration}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                          {vid.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {vid.channel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Animated Cartoon Theater with Real Multi-Voice Gemini TTS */
        <div className="space-y-4">
          {/* Voice Persona, Multi-Speaker & Audio Engine Bar */}
          <div className="bg-amber-50/80 dark:bg-slate-900 border border-amber-200/80 dark:border-slate-800 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1">
                <Mic className="w-4 h-4 text-amber-600 shrink-0" />
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  صوت الراوي:
                </label>
                <select
                  value={selectedVoice}
                  onChange={(e) => handleVoiceOrModeChange(e.target.value as VoiceOption, multiVoice)}
                  className="flex-1 sm:max-w-xs bg-white dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-amber-200 dark:border-slate-700">
                <button
                  onClick={() => handleVoiceOrModeChange(selectedVoice, true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    multiVoice
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>حوار بصوتين</span>
                </button>
                <button
                  onClick={() => handleVoiceOrModeChange(selectedVoice, false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    !multiVoice
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>راوٍ واحد</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/60 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                مصدر الصوت:
              </span>
              <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-amber-200 dark:border-slate-700">
                <button
                  onClick={() => handleEngineChange('free')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    audioEngineMode === 'free'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-50'
                  }`}
                >
                  الصوت المجاني الفوري (بلا حدود)
                </button>
                <button
                  onClick={() => handleEngineChange('gemini')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    audioEngineMode === 'gemini'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50'
                  }`}
                >
                  أصوات الاستوديو (HD)
                </button>
              </div>
            </div>
          </div>

          {/* Main Cartoon Theater Stage */}
          <div
            ref={playerContainerRef}
            className={`relative w-full overflow-hidden bg-slate-950 shadow-2xl border border-slate-800 flex flex-col justify-between ${
              isFullscreen
                ? 'fixed inset-0 z-[70] h-[100dvh] rounded-none'
                : 'min-h-[490px] sm:min-h-[540px] rounded-2xl sm:rounded-3xl'
            }`}
          >
            {/* Layered Animated Cartoon Scene */}
            <CartoonStage
              prophetId={prophet.id}
              theme={sceneTheme}
              iconSymbol={prophet.iconSymbol}
              isPlaying={isPlaying}
              multiVoice={multiVoice}
              activeSpeaker={activeSpeaker}
            />

            {/* Top Overlay Bar */}
            <div className="relative z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/75 to-transparent text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 shrink-0 tabular-nums">
                  مشهد {sceneIndex + 1} / {totalScenes}
                </span>
                <h3 className="text-xs sm:text-sm font-bold truncate">
                  قصة {prophet.name} — {currentChapter.title}
                </h3>
              </div>

              <button
                onClick={handleToggleFullscreen}
                className="w-9 h-9 rounded-xl bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors shrink-0"
                aria-label={isFullscreen ? 'تصغير الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>

            {/* Center Play / Loading / Error Overlay */}
            <div className="relative z-20 flex-1 min-h-[140px] flex items-center justify-center px-4">
              {(isLoadingAudio || audioError || !isPlaying || isCompleted) && (
                <>
                  {isLoadingAudio ? (
                    <div className="flex flex-col items-center gap-2.5 bg-black/75 backdrop-blur-md px-6 py-4 rounded-2xl text-white border border-white/15">
                      <Loader2 className="w-9 h-9 animate-spin text-amber-400" />
                      <span className="text-xs sm:text-sm font-bold">
                        جاري تحضير الصوت المجاني للمشهد...
                      </span>
                    </div>
                  ) : audioError ? (
                    <div className="flex flex-col items-center gap-3 bg-black/85 backdrop-blur-md px-5 py-5 rounded-2xl text-white border border-rose-500/40 max-w-md text-center">
                      <AlertCircle className="w-8 h-8 text-amber-400" />
                      <p className="text-xs sm:text-sm font-bold leading-relaxed">{audioError}</p>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        {isQuotaLimit && (
                          <button
                            onClick={() => handleEngineChange('free', true)}
                            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg"
                          >
                            تشغيل الآن بالصوت المجاني (بلا حدود)
                          </button>
                        )}
                        <button
                          onClick={() => {
                            unlockAudioElement();
                            playSceneAudio(sceneIndex);
                          }}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
                        >
                          إعادة المحاولة
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={handleTogglePlay} className="flex flex-col items-center gap-2 group">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-2xl transition-transform transform group-hover:scale-110">
                        {isCompleted ? (
                          <RotateCcw className="w-8 h-8" />
                        ) : (
                          <Play className="w-8 h-8 fill-current mr-1" />
                        )}
                      </div>
                      <span className="px-4 py-1.5 rounded-xl bg-black/75 text-white text-xs font-bold backdrop-blur-sm">
                        {isCompleted
                          ? 'إعادة تشغيل المسرح الكرتوني'
                          : audioEngineMode === 'free'
                            ? multiVoice
                              ? 'تشغيل القصة مجاناً بالحوار التفاعلي (بلا حدود)'
                              : 'تشغيل القصة مجاناً بصوت الراوي (بلا حدود)'
                            : multiVoice
                              ? 'تشغيل الرسوم المتحركة بالحوار الصوتي الحقيقي'
                              : 'تشغيل الرسوم المتحركة بصوت الراوي الحقيقي'}
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Bottom Stage Stack: Characters ABOVE Spoken Text + Live Word-by-Word Highlight + Controls */}
            <div className="relative z-20 mt-auto bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-3 pb-3 px-3 sm:px-5 space-y-2.5">
              {/* Characters Positioned Above Spoken Text */}
              <CartoonCharactersBar
                isPlaying={isPlaying}
                multiVoice={multiVoice}
                activeSpeaker={activeSpeaker}
              />

              {/* Visible Written Text with Word-by-Word Highlighting */}
              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 sm:px-5 py-3 text-center max-w-4xl mx-auto shadow-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${sceneIndex}-${activeLineIndex}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-1.5"
                  >
                    {currentChapter.quranVerse && !activeLine && (
                      <p className="text-xs sm:text-sm font-bold text-amber-300 leading-relaxed">
                        {currentChapter.quranVerse}
                      </p>
                    )}

                    {activeLine ? (
                      <div className="text-sm sm:text-base md:text-lg font-semibold leading-loose flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
                        <span
                          className={`font-extrabold px-2 py-0.5 rounded-lg text-xs sm:text-sm ${
                            activeLine.speaker === 'Companion'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          {activeLine.label}:
                        </span>
                        {activeLine.text
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean)
                          .map((word, wIdx) => {
                            const isCurrentWord = isPlaying && wIdx === activeWordIndex;
                            const isPastWord = isPlaying && wIdx < activeWordIndex;
                            const activeBg =
                              activeLine.speaker === 'Companion'
                                ? 'bg-sky-400 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.85)]'
                                : 'bg-amber-400 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.85)]';

                            return (
                              <span
                                key={wIdx}
                                className={`inline-block transition-all duration-150 ${
                                  isCurrentWord
                                    ? `${activeBg} font-extrabold px-1.5 py-0.5 rounded-lg scale-105`
                                    : isPastWord
                                      ? 'text-white'
                                      : 'text-white/80'
                                }`}
                              >
                                {word}
                              </span>
                            );
                          })}
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm md:text-base text-white/95 font-medium leading-relaxed">
                        {currentChapter.text}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Scene Progress Bar */}
              <div className="flex items-center gap-1.5 pt-1">
                {prophet.chapters.map((ch, idx) => {
                  const fillWidth = idx < sceneIndex ? 100 : idx === sceneIndex ? sceneProgress : 0;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectScene(idx)}
                      title={ch.title}
                      className="flex-1 h-2 rounded-full bg-white/25 overflow-hidden hover:h-2.5 transition-all"
                    >
                      <div
                        className="h-full bg-amber-400 transition-all duration-200"
                        style={{ width: `${fillWidth}%` }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between gap-2 text-white pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTogglePlay}
                    disabled={isLoadingAudio}
                    className="w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 flex items-center justify-center font-bold shadow-md transition-colors"
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                  </button>

                  <button
                    disabled={sceneIndex === 0}
                    onClick={() => handleSelectScene(Math.max(0, sceneIndex - 1))}
                    className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-35 flex items-center justify-center transition-colors"
                    aria-label="المشهد السابق"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    disabled={sceneIndex === totalScenes - 1}
                    onClick={() => handleSelectScene(Math.min(totalScenes - 1, sceneIndex + 1))}
                    className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-35 flex items-center justify-center transition-colors"
                    aria-label="المشهد التالي"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={cycleSpeed}
                    className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold tabular-nums"
                  >
                    {playbackRate}x
                  </button>

                  <button
                    onClick={() => setIsMuted((m) => !m)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-300" />
                    )}
                    <span className="hidden sm:inline">{isMuted ? 'الصوت مكتوم' : 'الصوت يعمل'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Scene Chapters Jump Pills */}
          <div className="flex flex-wrap gap-2">
            {prophet.chapters.map((ch, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectScene(idx)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  sceneIndex === idx
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-100'
                }`}
              >
                {idx + 1}. {ch.title}
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Hidden persistent audio element so mobile browsers keep playback unlocked */}
      <audio ref={audioRef} playsInline preload="auto" className="hidden" />
    </div>
  );
};
