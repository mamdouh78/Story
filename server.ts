import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

interface YouTubeVideoResult {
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
  style: string;
}

interface TtsCacheEntry {
  timestamp: number;
  audioBase64: string;
  mimeType: string;
  script: DialogueLine[];
}

interface FreeTtsSegment {
  speaker: 'Narrator' | 'Companion';
  label: string;
  text: string;
  audioBase64: string;
  mimeType: string;
}

const youtubeCache = new Map<string, { timestamp: number; videos: YouTubeVideoResult[] }>();
const ttsCache = new Map<string, TtsCacheEntry>();
const freeTtsCache = new Map<string, { timestamp: number; segments: FreeTtsSegment[] }>();
const modelCooldownUntil = new Map<string, number>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

const VALID_VOICES = new Set(['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr']);

const VOICE_STYLE_LABELS: Record<string, string> = {
  Charon: 'Warm, wise, calm grandfather-like Arabic storyteller for children',
  Kore: 'Warm, gentle, affectionate female Arabic teacher storytelling for children',
  Puck: 'Lively, engaging, expressive Arabic storyteller for kids',
  Fenrir: 'Deep, inspiring, heroic Arabic narrator for epic prophet stories',
  Zephyr: 'Soft, friendly, clear youthful Arabic voice for children',
};

// Module-scope shared Gemini clients
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function extractVideosFromYoutubeHtml(html: string): YouTubeVideoResult[] {
  const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
  if (!match) return [];

  try {
    const data = JSON.parse(match[1]);
    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];

    const results: YouTubeVideoResult[] = [];
    const seenIds = new Set<string>();

    for (const section of sections) {
      const items = section?.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const v = item?.videoRenderer;
        if (!v || !v.videoId || seenIds.has(v.videoId)) continue;

        const title = (v.title?.runs || []).map((r: any) => r.text).join('').trim();
        const duration = v.lengthText?.simpleText || '';
        const channel = v.ownerText?.runs?.[0]?.text || 'يوتيوب';

        if (!title || !duration || title.toLowerCase().includes('#shorts')) continue;

        seenIds.add(v.videoId);
        results.push({
          videoId: v.videoId,
          title,
          channel,
          duration,
          thumbnail: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
        });

        if (results.length >= 8) break;
      }
      if (results.length >= 8) break;
    }

    return results;
  } catch {
    return [];
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1, delayMs = 450): Promise<T> {
  let lastErr: any;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || '');
      const isTransient503 = msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!isTransient503 || i === retries) break;
      await new Promise((r) => setTimeout(r, delayMs * Math.pow(2, i)));
    }
  }
  throw lastErr;
}

function isQuotaError(err: any): boolean {
  const msg = String(err?.message || '');
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
}

function parseQuotaInfo(err: any): { waitSec: number; isDaily: boolean; formattedWait: string } {
  const msg = String(err?.message || '');
  const match = msg.match(/retryDelay["']?\s*:\s*["']?(\d+)s/i) || msg.match(/retry in (\d+)/i);
  const waitSec = match ? Number(match[1]) : 60;
  const isDaily = msg.includes('PerDay') || waitSec > 600;

  let formattedWait = `${waitSec} ثانية`;
  if (waitSec >= 3600) {
    const hrs = Math.floor(waitSec / 3600);
    const mins = Math.round((waitSec % 3600) / 60);
    formattedWait = mins > 0 ? `${hrs} ساعة و${mins} دقيقة` : `${hrs} ساعة`;
  } else if (waitSec >= 60) {
    const mins = Math.ceil(waitSec / 60);
    formattedWait = mins === 1 ? 'دقيقة واحدة' : `${mins} دقائق`;
  }

  return { waitSec, isDaily, formattedWait };
}

function recordModelCooldown(model: string, err: any) {
  if (!isQuotaError(err)) return;
  const { waitSec } = parseQuotaInfo(err);
  modelCooldownUntil.set(model, Date.now() + Math.min(waitSec, 3600) * 1000);
}

function isModelInCooldown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function buildCompactDialogue(
  prophetName: string,
  prophetTitle: string,
  quranSurah: string,
  moralLesson: string,
  chapterIndex: number,
  chapterTitle: string,
  chapterText: string,
  selectedVoice: string
): DialogueLine[] {
  const sentences = chapterText
    .split(/(?<=[.؟!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const firstPart = sentences.length >= 2 ? sentences.slice(0, Math.ceil(sentences.length / 2)).join(' ') : chapterText;
  const secondPart = sentences.length >= 2 ? sentences.slice(Math.ceil(sentences.length / 2)).join(' ') : '';
  const surahNote = quranSurah ? ` وقد ذُكرت قصته في ${quranSurah}.` : '';

  const aliQuestions = [
    `ما أعظم هذا يا عمي! وماذا حدث بعد ذلك في قصة ${prophetName}؟`,
    `سبحان الله! وكيف كانت العبرة من هذا الموقف يا عمي؟`,
    `يا لها من قصة مشوقة! أخبرني بالمزيد عن نبي الله ${prophetName}!`,
    `ما أجمل صبره وإيمانه! وما الدرس الذي نتعلمه يا عمي؟`,
  ];
  const aliQuestion = aliQuestions[chapterIndex % aliQuestions.length];

  return [
    {
      speaker: 'Narrator',
      label: 'الراوي',
      text: `يا علي، في مشهد ${chapterTitle} من قصة ${prophetName}${prophetTitle ? ` (${prophetTitle})` : ''}: ${firstPart}`,
      style: VOICE_STYLE_LABELS[selectedVoice],
    },
    {
      speaker: 'Companion',
      label: 'الطفل علي',
      text: aliQuestion,
      style: 'Curious, bright, enthusiastic Arab boy named Ali asking warmly',
    },
    {
      speaker: 'Narrator',
      label: 'الراوي',
      text: `${secondPart ? `${secondPart} ` : ''}${surahNote}${moralLesson ? ` والدرس لنا يا علي: ${moralLesson}` : ''}`.trim(),
      style: VOICE_STYLE_LABELS[selectedVoice],
    },
  ];
}

async function synthesizeSingleVoice(text: string, voiceName: string, style: string): Promise<string> {
  const model = 'gemini-3.8-flash-lite-tts';
  if (isModelInCooldown(model)) {
    const remaining = Math.max(1, Math.ceil(((modelCooldownUntil.get(model) || 0) - Date.now()) / 1000));
    throw new Error(`429 RESOURCE_EXHAUSTED PerDay retryDelay: "${remaining}s"`);
  }

  try {
    const response = await withRetry(() =>
      ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      })
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('لم يرجع نموذج الصوت بيانات صوتية صالحة.');
    }
    return base64Audio;
  } catch (err: any) {
    recordModelCooldown(model, err);
    throw err;
  }
}

function splitArabicTtsChunks(text: string, maxLen = 170): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.؟!،:])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = '';

  for (const s of sentences) {
    if (s.length > maxLen) {
      if (cur) {
        chunks.push(cur.trim());
        cur = '';
      }
      const words = s.split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (`${cur} ${w}`.trim().length > maxLen) {
          if (cur) chunks.push(cur.trim());
          cur = w;
        } else {
          cur = `${cur} ${w}`.trim();
        }
      }
    } else if (`${cur} ${s}`.trim().length > maxLen) {
      if (cur) chunks.push(cur.trim());
      cur = s;
    } else {
      cur = `${cur} ${s}`.trim();
    }
  }

  if (cur) chunks.push(cur.trim());
  return chunks;
}

async function synthesizeFreeArabicMp3(text: string): Promise<string> {
  const chunks = splitArabicTtsChunks(text, 170);
  if (chunks.length === 0) {
    throw new Error('لا يوجد نص لتوليد الصوت.');
  }

  const buffers = await Promise.all(
    chunks.map(async (chunk) => {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(
        chunk
      )}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
        },
      });
      if (!response.ok) {
        throw new Error(`Free TTS fetch failed with status ${response.status}`);
      }
      const arrBuf = await response.arrayBuffer();
      if (arrBuf.byteLength === 0) {
        throw new Error('Free TTS returned empty audio');
      }
      return Buffer.from(arrBuf);
    })
  );

  return Buffer.concat(buffers).toString('base64');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.use('/api', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.get('/api/youtube-stories', async (req, res) => {
    try {
      const prophetName = String(req.query.prophet || 'الأنبياء').trim();
      const style = String(req.query.style || 'clay').trim();

      const cleanName = prophetName
        .replace('عليه السلام', '')
        .replace('عليهما السلام', '')
        .replace('عليهم السلام', '')
        .replace('صلى الله عليه وسلم', '')
        .trim();

      let searchQuery = `قصص الانبياء بالصلصال قصة سيدنا ${cleanName}`;
      if (style === 'cartoon') {
        searchQuery = `قصة سيدنا ${cleanName} للاطفال كرتون كاملة`;
      } else if (style === 'drama') {
        searchQuery = `قصص الانبياء في القرآن يحيى الفخراني قصة ${cleanName}`;
      }

      const cacheKey = `${style}:${cleanName}`;
      const cached = youtubeCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return res.json({ videos: cached.videos, query: searchQuery });
      }

      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}&hl=ar&gl=EG`;
      const response = await fetch(ytUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
        },
      });

      if (!response.ok) {
        throw new Error(`YouTube fetch failed with status ${response.status}`);
      }

      const html = await response.text();
      const videos = extractVideosFromYoutubeHtml(html);

      youtubeCache.set(cacheKey, { timestamp: Date.now(), videos });
      res.json({ videos, query: searchQuery });
    } catch (err: any) {
      console.error('YouTube stories fetch error:', err);
      res.status(500).json({ error: err.message || 'تعذر جلب الفيديوهات حالياً', videos: [] });
    }
  });

  app.post('/api/tts/free-scene', async (req, res) => {
    const {
      prophetId,
      prophetName,
      prophetTitle = '',
      quranSurah = '',
      moralLesson = '',
      chapterIndex = 0,
      chapterTitle = '',
      chapterText,
      multiVoice = true,
    } = req.body;

    if (!chapterText || typeof chapterText !== 'string') {
      return res.status(400).json({ error: 'نص المشهد مطلوب لتوليد الصوت.' });
    }

    const cacheKey = `${prophetId || prophetName}:${chapterIndex}:${multiVoice ? 'multi-v4' : 'single-v4'}`;
    const cached = freeTtsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return res.json({ segments: cached.segments });
    }

    try {
      const lines: DialogueLine[] = multiVoice
        ? buildCompactDialogue(
            prophetName,
            prophetTitle,
            quranSurah,
            moralLesson,
            Number(chapterIndex) || 0,
            chapterTitle,
            chapterText,
            'Charon'
          )
        : [
            {
              speaker: 'Narrator',
              label: 'الراوي',
              text: `${chapterTitle}. في قصة نبي الله ${prophetName}${prophetTitle ? `، ${prophetTitle}` : ''}. ${chapterText}${
                quranSurah ? ` وقد ورد ذكر هذه القصة العظيمة في ${quranSurah}.` : ''
              }${moralLesson ? ` والدرس المستفاد: ${moralLesson}` : ''}`,
              style: VOICE_STYLE_LABELS.Charon,
            },
          ];

      const segments: FreeTtsSegment[] = await Promise.all(
        lines.map(async (line) => ({
          speaker: line.speaker,
          label: line.label,
          text: line.text,
          audioBase64: await synthesizeFreeArabicMp3(line.text),
          mimeType: 'audio/mpeg',
        }))
      );

      freeTtsCache.set(cacheKey, { timestamp: Date.now(), segments });
      return res.json({ segments });
    } catch (err: any) {
      console.error('Free TTS scene error:', err);
      return res.status(502).json({
        error: 'تعذر جلب الصوت المجاني من الخادم حالياً.',
        detail: err?.message || '',
      });
    }
  });

  app.post('/api/tts/scene', async (req, res) => {
    const {
      prophetId,
      prophetName,
      prophetTitle = '',
      quranSurah = '',
      moralLesson = '',
      chapterIndex = 0,
      chapterTitle = '',
      chapterText,
      voiceName = 'Charon',
      multiVoice = true,
    } = req.body;

    if (!chapterText || typeof chapterText !== 'string') {
      return res.status(400).json({ error: 'نص المشهد مطلوب لتوليد الصوت.' });
    }

    const selectedVoice = VALID_VOICES.has(voiceName) ? voiceName : 'Charon';
    const companionVoice = selectedVoice === 'Zephyr' || selectedVoice === 'Kore' ? 'Puck' : 'Zephyr';
    const cacheKey = `${prophetId || prophetName}:${chapterIndex}:${selectedVoice}:${multiVoice ? 'multi-v4' : 'single-v4'}`;

    const dialogue = buildCompactDialogue(
      prophetName,
      prophetTitle,
      quranSurah,
      moralLesson,
      Number(chapterIndex) || 0,
      chapterTitle,
      chapterText,
      selectedVoice
    );

    const enrichedSingleText = `${chapterTitle}. في قصة نبي الله ${prophetName}${prophetTitle ? `، ${prophetTitle}` : ''}. ${chapterText}${
      quranSurah ? ` وقد ورد ذكر هذه القصة العظيمة في ${quranSurah}.` : ''
    }${moralLesson ? ` والدرس المستفاد: ${moralLesson}` : ''}`;

    try {
      const cached = ttsCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return res.json({
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          script: cached.script,
        });
      }

      if (multiVoice && !isModelInCooldown('gemini-3.8-flash-tts')) {
        try {
          // Single request to gemini-3.8-flash-tts for 2-speaker theatrical dialogue
          const multiResponse = await withRetry(() =>
            ttsAi.models.generateContent({
              model: 'gemini-3.8-flash-tts',
              contents: [
                {
                  role: 'user',
                  parts: dialogue.map((line) => ({
                    text: `${line.speaker}: ${line.text}`,
                    speechMetadata: {
                      speaker: line.speaker,
                      style: line.style,
                    },
                  })),
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  multiSpeakerVoiceConfig: {
                    speakerVoiceConfigs: [
                      {
                        speaker: 'Narrator',
                        voiceConfig: {
                          prebuiltVoiceConfig: { voiceName: selectedVoice },
                        },
                      },
                      {
                        speaker: 'Companion',
                        voiceConfig: {
                          prebuiltVoiceConfig: { voiceName: companionVoice },
                        },
                      },
                    ],
                  },
                },
              },
            })
          );

          const base64Audio = multiResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!base64Audio) {
            throw new Error('لم يرجع نموذج الصوت بيانات صوتية صالحة.');
          }

          ttsCache.set(cacheKey, {
            timestamp: Date.now(),
            audioBase64: base64Audio,
            mimeType: 'audio/wav',
            script: dialogue,
          });

          return res.json({
            audioBase64: base64Audio,
            mimeType: 'audio/wav',
            script: dialogue,
          });
        } catch (multiErr: any) {
          recordModelCooldown('gemini-3.8-flash-tts', multiErr);
          if (!isQuotaError(multiErr)) {
            console.log('Multi-speaker TTS switched to single-voice model:', multiErr?.message || 'unavailable');
          }
        }
      }

      // Single request to gemini-3.8-flash-lite-tts
      const singleScript: DialogueLine[] = [
        {
          speaker: 'Narrator',
          label: 'الراوي',
          text: enrichedSingleText,
          style: VOICE_STYLE_LABELS[selectedVoice],
        },
      ];

      const audioBase64 = await synthesizeSingleVoice(
        enrichedSingleText,
        selectedVoice,
        VOICE_STYLE_LABELS[selectedVoice]
      );

      ttsCache.set(cacheKey, {
        timestamp: Date.now(),
        audioBase64,
        mimeType: 'audio/wav',
        script: singleScript,
      });

      return res.json({
        audioBase64,
        mimeType: 'audio/wav',
        script: singleScript,
      });
    } catch (err: any) {
      if (isQuotaError(err)) {
        const { isDaily, formattedWait } = parseQuotaInfo(err);
        return res.status(429).json({
          quotaExceeded: true,
          isDailyLimit: isDaily,
          fallbackScript: multiVoice
            ? dialogue
            : [{ speaker: 'Narrator', label: 'الراوي', text: enrichedSingleText }],
          error: isDaily
            ? `تم استهلاك الحصة اليومية المجانية لأصوات الاستوديو (١٠ طلبات يومياً، تتجدد خلال ${formattedWait}). يمكنك إضافة مفتاح API مدفوع في Settings > Secrets لزيادة الحصة، أو استخدام صوت المتصفح التفاعلي فوراً بدون حدود.`
            : `تم الوصول مؤقتاً للحد الدقيق لطلبات الصوت. يرجى الانتظار ${formattedWait} أو استخدام صوت المتصفح التفاعلي فوراً.`,
        });
      }
      console.error('Gemini TTS error:', err);
      res.status(500).json({ error: err.message || 'تعذر توليد الصوت الطبيعي حالياً' });
    }
  });

  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { prompt, prophetName } = req.body;
      const systemInstruction = `أنت معلم ومربٍّ إسلامي دافئ ومحب للأطفال، متخصص في شرح قصص الأنبياء وسيرهم بأسلوب بسيط وشيق ومناسب للأطفال (بين 5 و 12 سنة). التزم التزاماً تاماً بمنهج أهل السنة والجماعة والمصادر المعتمدة بالأزهر الشريف: القرآن الكريم، والأحاديث النبوية الصحيحة (البخاري ومسلم)، وكتب التفسير والسير المعتمدة كالإمام ابن كثير في البداية والنهاية. تجنب تماماً الإسرائيليات أو الروايات الضعيفة والموضوعة، ورسّخ في قلوب الأطفال عقيدة التوحيد الخالص لله، ومحبة الأنبياء، والقيم الأخلاقية كالصدق والصبر والأمانة وبر الوالدين.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt || `حدثني عن العبرة من قصة ${prophetName || 'الأنبياء'} بأسلوب مبسط للأطفال`,
          config: {
            systemInstruction,
          },
        })
      );

      res.json({ text: response.text || 'أحسنت السؤال يا بطل! استمر في القراءة والتعلم.' });
    } catch (err: any) {
      if (isQuotaError(err)) {
        const { formattedWait } = parseQuotaInfo(err);
        return res.status(429).json({
          error: `تم الوصول مؤقتاً لحد الاستخدام المجاني للمحادثة. يرجى المحاولة بعد ${formattedWait} أو إضافة مفتاح API مدفوع في Settings > Secrets.`,
        });
      }
      console.error('Gemini API error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate content' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
