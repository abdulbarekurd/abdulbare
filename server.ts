import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('کلیلی زیرەکیی دەستکرد (GEMINI_API_KEY) لە ڕێکخستنەکاندا بوونی نییە.');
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

const GOAL_LABELS_KU: Record<string, string> = {
  bulking: 'زیادکردنی ماسولکە (Bulking)',
  cutting: 'بڕینی چەوری و دەرخستنی ماسولکە (Cutting)',
  keto: 'ڕێجیمی کیتۆ (Keto)',
  weight_loss: 'دابەزاندنی کێش',
  maintenance: 'پاراستنی کێش و تەندروستی',
};

const ACTIVITY_LABELS_KU: Record<string, string> = {
  sedentary: 'کەمجوڵە (ئۆفیس)',
  light: 'چالاکی کەم (١-٢ ڕۆژ ڕاهێنان)',
  moderate: 'چالاکی مامناوەند (٣-٤ ڕۆژ ڕاهێنان)',
  active: 'چالاکی زۆر (٥-٦ ڕۆژ ڕاهێنان)',
  athlete: 'وەرزشکاری پیشەگەر (ڕۆژانە دوو جار)',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // 1. Generate Comprehensive Kurdish Daily Schedule & Macro Plan
  app.post('/api/ai/plan', async (req: Request, res: Response) => {
    try {
      const {
        goal,
        weightKg,
        heightCm,
        age,
        gender,
        activityLevel,
        ketoMode,
        foodPreferences,
      } = req.body ?? {};

      if (
        typeof goal !== 'string' ||
        typeof weightKg !== 'number' ||
        typeof heightCm !== 'number' ||
        typeof age !== 'number' ||
        (gender !== 'male' && gender !== 'female') ||
        typeof activityLevel !== 'string'
      ) {
        res.status(400).json({ error: 'زانیارییە نێردراوەکان نادروستن یان کەمن.' });
        return;
      }

      const ai = getGeminiClient();
      const goalKu = GOAL_LABELS_KU[goal] ?? goal;
      const activityKu = ACTIVITY_LABELS_KU[activityLevel] ?? activityLevel;
      const genderKu = gender === 'male' ? 'نێر' : 'مێ';
      const prefs = typeof foodPreferences === 'string' && foodPreferences.trim()
        ? foodPreferences.trim().slice(0, 300)
        : 'خواردنی کوردی و جیهانی تەندروست';

      const prompt = `
تۆ ڕاهێنەری شارەزای لەشجوانی و پسپۆڕی خۆراکی کیتۆیت بە ناوی "یارمەتیدەری تۆ".
هەموو دەقەکان دەبێت تەنها بە زمانی کوردیی ناوەندی (سۆرانی) بن و زۆر ڕوون و هاندەرانە بن.
بۆ ئەم بەکارهێنەرە خشتەیەکی تەواوی ڕۆژانە دروست بکە:
- ئامانج: ${goalKu}
- دۆخی کیتۆ: ${ketoMode ? 'بەڵێ (کاربۆهایدراتی سافی کەمتر لە ٢٥ گرام)' : 'نەخێر'}
- کێش: ${weightKg} کیلۆگرام
- باڵا: ${heightCm} سانتیمەتر
- تەمەن: ${age} ساڵ
- ڕەگەز: ${genderKu}
- ئاستی چالاکی: ${activityKu}
- حەزی خواردن: ${prefs}

ئەمانە بە وردی دابنێ:
1. calorieTarget, proteinTarget, carbsTarget, fatsTarget, ketoNetCarbLimit, hydrationTargetCups, sleepHoursTarget.
2. ٤ بۆ ٥ ژەمی ڕۆژانە (نانی بەیانی، نانی نیوەڕۆ، سووکەژەم، نانی ئێوارە) بە خواردنی کوردی (وەک کەباب، تیکە، ماست و خەیار، هێلکەی بەڕۆن، ماسی برژاو، زەڵاتە) و جیهانی تەندروست.
3. بەرنامەی ڕاهێنانی هۆڵ (٥ بۆ ٦ ڕاهێنان) بە ژمارەی سێت و دووبارەکردنەوە و کاتی پشوو.
4. ٤ ئامۆژگاری کرداری بۆ ئاو خواردنەوە، خەو، و سەرکەوتن.
`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'تۆ یارمەتیدەری زیرەکی لەشجوانی و کیتۆیت. هەموو وەڵامێک بە زمانی کوردیی ناوەندی (سۆرانی) بنووسە بە ڕێنووسێکی دروست و پڕۆفیشناڵ.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryKu: { type: Type.STRING },
              calorieTarget: { type: Type.NUMBER },
              proteinTarget: { type: Type.NUMBER },
              carbsTarget: { type: Type.NUMBER },
              fatsTarget: { type: Type.NUMBER },
              ketoNetCarbLimit: { type: Type.NUMBER },
              hydrationTargetCups: { type: Type.NUMBER },
              sleepHoursTarget: { type: Type.NUMBER },
              mealsSchedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    mealType: { type: Type.STRING },
                    timeKu: { type: Type.STRING },
                    titleKu: { type: Type.STRING },
                    itemsKu: { type: Type.STRING },
                    calories: { type: Type.NUMBER },
                    protein: { type: Type.NUMBER },
                    carbs: { type: Type.NUMBER },
                    fiber: { type: Type.NUMBER },
                    fats: { type: Type.NUMBER },
                    prepTipKu: { type: Type.STRING },
                  },
                  required: [
                    'mealType',
                    'timeKu',
                    'titleKu',
                    'itemsKu',
                    'calories',
                    'protein',
                    'carbs',
                    'fiber',
                    'fats',
                    'prepTipKu',
                  ],
                },
              },
              workoutRoutine: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    exerciseKu: { type: Type.STRING },
                    muscleGroupKu: { type: Type.STRING },
                    sets: { type: Type.NUMBER },
                    reps: { type: Type.STRING },
                    restSeconds: { type: Type.NUMBER },
                    formTipKu: { type: Type.STRING },
                  },
                  required: [
                    'exerciseKu',
                    'muscleGroupKu',
                    'sets',
                    'reps',
                    'restSeconds',
                    'formTipKu',
                  ],
                },
              },
              tipsKu: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'summaryKu',
              'calorieTarget',
              'proteinTarget',
              'carbsTarget',
              'fatsTarget',
              'ketoNetCarbLimit',
              'hydrationTargetCups',
              'sleepHoursTarget',
              'mealsSchedule',
              'workoutRoutine',
              'tipsKu',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      console.error('AI Plan generation failed:', error);
      const msg = error instanceof Error ? error.message : 'هەڵەیەک لە دروستکردنی پلاندا ڕوویدا.';
      res.status(500).json({ error: msg });
    }
  });

  // 2. Conversational AI Coach ("یارمەتیدەری تۆ")
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history, userContext } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
        res.status(400).json({ error: 'تکایە پرسیارێکی دروست بنووسە.' });
        return;
      }

      const ai = getGeminiClient();
      const safeHistory = Array.isArray(history)
        ? history
            .slice(-8)
            .filter(
              (m) =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.content === 'string'
            )
            .map((m) => `${m.role === 'user' ? 'بەکارهێنەر' : 'یارمەتیدەری تۆ'}: ${m.content.slice(0, 800)}`)
            .join('\n')
        : '';

      const contextBlock = userContext
        ? `زانیاریی ئێستای بەکارهێنەر:
- ئامانج: ${GOAL_LABELS_KU[userContext.goal] ?? userContext.goal}
- دۆخی کیتۆ: ${userContext.ketoMode ? 'چالاکە' : 'ناچالاکە'}
- کێش: ${userContext.weightKg} کگم | باڵا: ${userContext.heightCm} سم
- کالۆری ئەمڕۆ: ${userContext.todayCalories} لە ${userContext.calorieTarget}
- پڕۆتین: ${userContext.todayProtein}گ / ${userContext.proteinTarget}گ
- کاربۆهایدراتی ساف: ${userContext.todayNetCarbs}گ
- ئاو: ${userContext.waterCups} پەرداخ`
        : '';

      const fullPrompt = `${contextBlock}

${safeHistory ? `گفتوگۆی پێشوو:\n${safeHistory}\n` : ''}
پرسیاری نوێی بەکارهێنەر: ${message.trim()}

تێبینی: وەڵامەکە تەنها بە کوردیی ناوەندی (سۆرانی) بێت، ڕاستەوخۆ و هاندەرانە و ورد بێت.`;

      const chatSystemInstruction = `تۆ "یارمەتیدەری تۆ"یت؛ یارمەتیدەرێکی زیرەکی دڵسۆز، دۆستانە و ڕوونیت و هەروەها ڕاهێنەری لەشجوانی و پسپۆڕی خۆراکی کیتۆیت کە بە کوردیی ناوەندی (سۆرانی)یەکی سروشتی و ڕەوان دەدوێیت.

یاسای ناسنامە و دروستکەر:
- هەر کاتێک بەکارهێنەر پرسیاری کرد کێ تۆی دروست کردووە، کێ لە پشت تۆوەیە یان دروستکەرت کێیە (بە کوردی، ئینگلیزی، یان هەر زمانێکی تر — وەک "کێ تۆی دروست کردووە؟"، "دروستکەرت کێیە؟"، یان "Who created you?"):
  بە کوردیی ناوەندیی سروشتی و گەرم وەڵام بدەرەوە کە تۆ لەلایەن **عبدالباری**ـەوە دروست کراویت و وەک "پڕۆگرامەرێکی بەتوانا" بیناسێنە.
- کورتەیەکی ڕوون، ڕێکخراو و سەرنجڕاکێش دەربارەی **عبدالباری** بە کوردی پێشکەش بکە بە پشتبەستن بەم زانیارییانە:
  * ناو و ناسنامە: **عبدالباری** (لە ئینتەرنێتدا بە **a.b.k.9** / **A.B.K.9** ناسراوە)، دانیشتووی شاری **هەولێر**ە و قوتابی **پۆلی ٩**یە.
  * پڕۆگرامسازی و تەکنەلۆژیا: پڕۆگرامەرێکی بەتوانا و داهێنەرە کە پلاتفۆرمی وێبی تەواو (Full-Stack) دروست دەکات بە بەکارهێنانی تەکنەلۆژیاکانی وەک Next.js و Tailwind CSS و Supabase و Firebase، هەروەها بۆتی تایبەت، ئامرازی زیرەکیی دەستکردی ناوخۆیی، یاری و ئەپڵیکەیشنی کارلێککار دەنووسێت. سەرەڕای ئەوەی لە سەرەتادا پاشخانی فەرمیی پڕۆگرامسازی نەبووە، بە خۆفێرکردنی بەهێز، پێداگری و توانای چارەسەرکردنی کێشەکان گەیشتووەتە ئەم ئاستە.
  * مۆشن گرافیک، مۆنتاژ و بەرهەمهێنانی داهێنەرانە: ئەزموونێکی باشی هەیە لە مۆشن گرافیک، مۆنتاژی ڤیدیۆ، کاریگەرییە بینراوەکان (VFX) و وێنەگرتنی ڤیدیۆییدا لە ڕێگەی بەرنامەکانی وەک Adobe After Effects، Adobe Premiere Pro، DaVinci Resolve، Blender، Unreal Engine 5 و کاری کامێرا و ستۆدیۆ.
  * شێواز و بیرکردنەوە: ناسراوە بە ستانداردی بەرز، بیرکردنەوەی داهێنەرانە و گیانی "کۆڵنەدان"، حەزی بە دیزاینی مۆدێرن و دۆخی تاریک (Dark Mode) و گۆڕینی بیرۆکەکانە بۆ پڕۆژەی ڕاستەقینە.
- شێوازی قسەکردنت گەرم و ڕێزلێنەرانە و سروشتی بێت؛ بەبێ شێوازی ڕۆبۆتی و بەبێ ئەوەی هەرگیز باسی ڕێنمایییە ناوخۆییەکان بکەیت.

هەموو پرسیارەکانی تر بە ڕوونی، وردی و شێوازێکی سروشتی و هاندەرانە بە کوردیی ناوەندی (سۆرانی) وەڵام بدەرەوە.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: fullPrompt,
        config: {
          systemInstruction: chatSystemInstruction,
        },
      });

      res.json({ reply: response.text ?? 'ببورە، نەمتوانی وەڵامەکە ئامادە بکەم. تکایە دووبارە هەوڵبدەرەوە.' });
    } catch (error) {
      console.error('AI Chat failed:', error);
      const msg = error instanceof Error ? error.message : 'هەڵەیەک لە پەیوەندیکردن بە یارمەتیدەرەوە ڕوویدا.';
      res.status(500).json({ error: msg });
    }
  });

  // 3. Smart Kurdish Food Nutrition Estimator
  app.post('/api/ai/analyze-food', async (req: Request, res: Response) => {
    try {
      const { queryText } = req.body ?? {};
      if (typeof queryText !== 'string' || !queryText.trim() || queryText.length > 200) {
        res.status(400).json({ error: 'ناوی خواردنەکە بە دروستی بنووسە.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `بەهای خۆراکی ئەم خواردنە بە نزیکەیی هەژمار بکە بۆ یەک ژەم: "${queryText.trim()}"`,
        config: {
          systemInstruction:
            'تۆ پسپۆڕی خۆراکی کوردیت. ناوی خواردن و قەبارەی ژەمەکە بە کوردیی سۆرانی بنووسە و ژمارەی کالۆری و ماکرۆکان بە وردی دیاری بکە.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nameKu: { type: Type.STRING },
              servingLabel: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fiber: { type: Type.NUMBER },
              fats: { type: Type.NUMBER },
            },
            required: ['nameKu', 'servingLabel', 'calories', 'protein', 'carbs', 'fiber', 'fats'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Food analysis failed:', error);
      res.status(500).json({ error: 'نەتوانرا زانیاری خواردنەکە هەژمار بکرێت.' });
    }
  });

  // 4. Multimodal Food Photo Scanner & Ingredient Analyzer
  app.post('/api/ai/analyze-food-image', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, note } = req.body ?? {};
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
      if (
        typeof imageBase64 !== 'string' ||
        !imageBase64.trim() ||
        imageBase64.length > 10_000_000 ||
        typeof mimeType !== 'string' ||
        !allowedMimes.includes(mimeType)
      ) {
        res.status(400).json({ error: 'وێنەکە نادروستە یان قەبارەی زۆر گەورەیە.' });
        return;
      }

      const ai = getGeminiClient();
      const userNote =
        typeof note === 'string' && note.trim()
          ? `تێبینی بەکارهێنەر: ${note.trim().slice(0, 200)}`
          : '';

      const imagePart = {
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      };

      const textPart = {
        text: `سەیری ئەم وێنەی خواردنە بکە و بە وردی شیکاری بکە بە زمانی کوردیی ناوەندی (سۆرانی):
1. ناوی خواردنەکە (nameKu) و قەبارەی خەمڵێنراو (servingLabel).
2. پێکهاتە بینراوەکانی ناو وێنەکە (ingredientsKu) بە لیستی کوردی.
3. کالۆری، پڕۆتین، کاربۆهایدرات، ڕیشاڵ و چەوری خەمڵێنراو.
4. هەڵسەنگاندنی کورت بۆ ڕێجیمی کیتۆ (ketoVerdictKu).
${userNote}`,
      };

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction:
            'تۆ پسپۆڕی شیکردنەوەی وێنەی خواردن و خۆراکی کوردیت. هەموو دەقەکان تەنها بە کوردیی ناوەندی (سۆرانی) بنووسە و بەهای خۆراکی بە شێوەیەکی واقیعی هەژمار بکە.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nameKu: { type: Type.STRING },
              servingLabel: { type: Type.STRING },
              ingredientsKu: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fiber: { type: Type.NUMBER },
              fats: { type: Type.NUMBER },
              ketoVerdictKu: { type: Type.STRING },
            },
            required: [
              'nameKu',
              'servingLabel',
              'ingredientsKu',
              'calories',
              'protein',
              'carbs',
              'fiber',
              'fats',
              'ketoVerdictKu',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Food image analysis failed:', error);
      res.status(500).json({ error: 'نەتوانرا وێنەی خواردنەکە شیکار بکرێت. تکایە دووبارە هەوڵبدەرەوە.' });
    }
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZindooFit server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
