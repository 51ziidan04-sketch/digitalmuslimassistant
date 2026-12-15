import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatus(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  if (message.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      message: 'AI service is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (message.includes('free tier is not available') || message.includes('billing')) {
    return {
      status: 403,
      message:
        'Gemini API free tier is unavailable on this project. Please enable billing or set a valid GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API access denied. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (message.includes('404') || message.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found. Please check server model configuration.',
    };
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message };
}

function parseJsonResponse<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'digital-muslim-assistant' });
});

app.post('/api/ai/advise', async (req: Request, res: Response) => {
  try {
    const { topic, question, screenTimeMinutes, dailyGoalMinutes, history } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim() || question.length > 1500) {
      res.status(400).json({ error: 'Please provide a clear question (1 to 1500 characters).' });
      return;
    }
    const safeTopic =
      typeof topic === 'string' && topic.trim() ? topic.trim().slice(0, 80) : 'Digital Ethics';
    const contextNote =
      typeof screenTimeMinutes === 'number' && typeof dailyGoalMinutes === 'number'
        ? `User's logged screen time today: ${screenTimeMinutes} mins against a ${dailyGoalMinutes} min goal.`
        : '';

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .filter(
            (item): item is { role: 'user' | 'model'; text: string } =>
              Boolean(item) &&
              (item.role === 'user' || item.role === 'model') &&
              typeof item.text === 'string' &&
              item.text.trim().length > 0
          )
          .map((item) => ({
            role: item.role,
            parts: [{ text: item.text.trim().slice(0, 1500) }],
          }))
      : [];

    const ai = getGeminiClient();
    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history: safeHistory,
      config: {
        systemInstruction:
          'You are the Digital Muslim Assistant ethical guide for young Muslims. Provide clear, compassionate, practical guidance grounded in mainstream Islamic ethics (Amanah/trust, Sidq/honesty, Hifz al-Waqt/stewardship of time, respectful speech, avoiding ghibah/backbiting, guarding eyes and privacy, and using AI tools honestly without academic cheating). Only cite well-known, verified Quran verses (with Surah:Ayah) or authentic Hadith collections (Bukhari/Muslim/Tirmidhi). Keep tone warm, modern, non-judgmental, and concise.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: 'Clear 2-3 sentence practical answer.' },
            islamicPrinciple: {
              type: Type.STRING,
              description: 'Core Islamic ethical concept (e.g., Amanah, Ihsan, Sidq).',
            },
            reference: {
              type: Type.STRING,
              description: 'Verified Quran Surah:Ayah or Sahih Hadith reference with short translation.',
            },
            actionableSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 concrete steps the user can apply immediately.',
            },
            aiHonestyNote: {
              type: Type.STRING,
              description: 'Specific guidance on transparent and honest digital/AI conduct.',
            },
          },
          required: ['summary', 'islamicPrinciple', 'reference', 'actionableSteps', 'aiHonestyNote'],
        },
      },
    });

    const response = await chat.sendMessage({
      message: `Topic: ${safeTopic}\n${contextNote}\nUser Question: ${question.trim()}`,
    });

    const parsed = parseJsonResponse(response.text);
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/screen-coach', async (req: Request, res: Response) => {
  try {
    const { todayMinutes, goalMinutes, topCategories, weeklyAvgMinutes } = req.body ?? {};
    if (typeof todayMinutes !== 'number' || typeof goalMinutes !== 'number') {
      res.status(400).json({ error: 'Numeric todayMinutes and goalMinutes are required.' });
      return;
    }

    const categoriesText = Array.isArray(topCategories)
      ? topCategories
          .slice(0, 5)
          .map((c: { name?: string; minutes?: number }) => `${String(c?.name ?? 'Other')}: ${Number(c?.minutes ?? 0)}m`)
          .join(', ')
      : 'Not specified';

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Today's self-logged screen time: ${todayMinutes} mins. Daily goal: ${goalMinutes} mins. Weekly average: ${Number(weeklyAvgMinutes ?? todayMinutes)} mins. Category breakdown: ${categoriesText}.`,
      config: {
        systemInstruction:
          'You are a mindful Islamic digital wellness coach. Analyze the user-logged screen time data and return practical, encouraging habits grounded in barakah (blessing in time), Salah breaks, and intentional device use. Never claim automatic device monitoring; treat inputs as self-logged.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            statusHeadline: { type: Type.STRING },
            coachingAdvice: { type: Type.STRING },
            recommendedBreakPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            offlineSunnahSwap: { type: Type.STRING },
          },
          required: ['statusHeadline', 'coachingAdvice', 'recommendedBreakPlan', 'offlineSunnahSwap'],
        },
      },
    });

    const parsed = parseJsonResponse(response.text);
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/reflection-prompt', async (req: Request, res: Response) => {
  try {
    const { reflectionNote, mood, challengesCompletedCount } = req.body ?? {};
    if (typeof reflectionNote !== 'string' || !reflectionNote.trim() || reflectionNote.length > 1500) {
      res.status(400).json({ error: 'Please write a brief reflection note first.' });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Mood: ${String(mood ?? 'Reflective').slice(0, 40)}. Completed detox challenges today: ${Number(challengesCompletedCount ?? 0)}. Reflection: ${reflectionNote.trim()}`,
      config: {
        systemInstruction:
          'You guide daily Islamic self-reflection (Muhasabah). Respond with warmth, gratitude (Shukr), and gentle accountability regarding digital habits. Keep it concise.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            muhasabahInsight: { type: Type.STRING },
            duaOrDhikrSuggestion: { type: Type.STRING },
            tomorrowIntention: { type: Type.STRING },
          },
          required: ['muhasabahInsight', 'duaOrDhikrSuggestion', 'tomorrowIntention'],
        },
      },
    });

    const parsed = parseJsonResponse(response.text);
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/generate-svg-card', async (req: Request, res: Response) => {
  try {
    const { theme, headline, subtitle, reference, palette } = req.body ?? {};
    if (typeof headline !== 'string' || !headline.trim()) {
      res.status(400).json({ error: 'Headline text is required to compose a layered SVG reminder.' });
      return;
    }

    const safeTheme = typeof theme === 'string' ? theme.slice(0, 80) : 'Islamic Geometric Sanctuary';
    const safeHeadline = headline.trim().slice(0, 120);
    const safeSubtitle = typeof subtitle === 'string' ? subtitle.trim().slice(0, 220) : '';
    const safeRef = typeof reference === 'string' ? reference.trim().slice(0, 100) : '';
    const safePalette =
      palette === 'white' || palette === 'ivory'
        ? 'Ice White (#F5FAFD) background, Deep Ocean Blue (#0B3B66) geometry & text, Vibrant Cyan (#0891B2) accents'
        : palette === 'midnight' || palette === 'charcoal'
          ? 'Midnight Navy (#081421) background, Luminous Cyan (#38BDF8) geometry, Crisp Ice White (#F0F9FF) text'
          : 'Deep Ocean Blue (#0B3B66) background, Bright Cyan (#22D3EE) geometry & borders, Pure White (#FFFFFF) text';

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Create a clean, artistic, high-craft SVG poster (viewBox="0 0 800 500", width="800", height="500") for an Islamic Digital Wellness reminder card.
Theme: ${safeTheme}
Color Palette: ${safePalette}
Headline Text: "${safeHeadline}"
Subtitle Quote: "${safeSubtitle}"
Reference Text: "${safeRef}"

Strict SVG structural requirements:
1. Return ONLY a valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"> root.
2. Organize the entire SVG into 5 clearly named <g> layer groups with data-layer-name attributes:
   - <g id="layer-backdrop" data-layer-name="Background Canvas"> with <rect width="800" height="500" .../>
   - <g id="layer-geometry" data-layer-name="Islamic Geometric Star"> with crisp 8-point Khatam geometric star & subtle lattice paths/polygons
   - <g id="layer-arch" data-layer-name="Architectural Mihrab Frame"> with refined double hairline border and pointed arch motif
   - <g id="layer-typography" data-layer-name="Reminder Typography"> containing <text id="svg-headline">, <text id="svg-subtitle"> (wrap long subtitle into 2-3 <tspan> lines centered nicely), and <text id="svg-reference">
   - <g id="layer-seal" data-layer-name="Cyan Emblem Seal"> with an ornamental crescent/geometric seal at top or bottom
3. Ensure every <text> element uses clean serif/sans font-family, readable font-size, high contrast, and stays well inside margins (x="400" text-anchor="middle").
4. No <script>, no foreignObject, no external image URLs, no event handlers.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            svgMarkup: { type: Type.STRING, description: 'Complete valid SVG markup starting with <svg and ending with </svg>.' },
            designNote: { type: Type.STRING, description: 'Short 1-sentence description of the geometric composition.' },
          },
          required: ['svgMarkup', 'designNote'],
        },
      },
    });

    const parsed = parseJsonResponse<{ svgMarkup?: unknown; designNote?: string }>(response.text);
    if (typeof parsed.svgMarkup !== 'string' || !parsed.svgMarkup.includes('<svg')) {
      res.status(502).json({ error: 'The model did not return valid SVG markup. Please try again.' });
      return;
    }
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) { return url; }
export class ErrorOverlay extends HTMLElement {}
`);
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Digital Muslim Assistant server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
