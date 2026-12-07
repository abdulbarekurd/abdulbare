import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bot,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  Dumbbell,
  Utensils,
  Droplets,
  Moon,
  Camera,
} from 'lucide-react';
import { CameraFoodScanner, AnalyzedFoodPhotoResult } from './CameraFoodScanner';
import {
  ActivityLevel,
  AiMealItem,
  AiPlan,
  ChatMessage,
  GenderType,
  GoalType,
  MealType,
  UserProfile,
} from '../types/fitness';
import { ACTIVITY_OPTIONS, GOAL_OPTIONS } from '../data/kurdishFoods';

interface AiCoachViewProps {
  profile: UserProfile;
  todayStats: {
    calories: number;
    protein: number;
    netCarbs: number;
    waterCups: number;
  };
  latestPlan: AiPlan | null;
  chatMessages: ChatMessage[];
  onSaveAiPlan: (plan: Omit<AiPlan, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  onApplyPlanTargets: (plan: AiPlan) => Promise<void>;
  onAddMealFromPlan: (meal: AiMealItem) => Promise<void>;
  onSendChatMessage: (userText: string, aiReply: string) => Promise<void>;
  onGoToWorkout: () => void;
}

const STARTER_PROMPTS = [
  'لە ڕێجیمی کیتۆدا چی بخۆم کاتێک شەوان برسی دەبم؟',
  'بۆ زیادکردنی ماسولکە دوای هۆڵ چی بخۆم؟',
  'چەند خواردنی کوردیم پێ بڵێ کە کاربۆهایدراتیان کەم بێت',
];

function mapMealType(raw: string): MealType {
  if (raw.includes('breakfast') || raw.includes('بەیانی')) return 'breakfast';
  if (raw.includes('dinner') || raw.includes('ئێوارە')) return 'dinner';
  if (raw.includes('snack') || raw.includes('سووک')) return 'snack';
  return 'lunch';
}

export const AiCoachView: React.FC<AiCoachViewProps> = ({
  profile,
  todayStats,
  latestPlan,
  chatMessages,
  onSaveAiPlan,
  onApplyPlanTargets,
  onAddMealFromPlan,
  onSendChatMessage,
  onGoToWorkout,
}) => {
  const [subTab, setSubTab] = useState<'planner' | 'chat'>('planner');

  // Generator Form State
  const [goal, setGoal] = useState<GoalType>(profile.goal);
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [age, setAge] = useState(String(profile.age));
  const [gender, setGender] = useState<GenderType>(profile.gender);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [ketoMode, setKetoMode] = useState(profile.ketoMode);
  const [foodPreferences, setFoodPreferences] = useState(profile.foodPreferences || '');

  const [generating, setGenerating] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatScannerOpen, setChatScannerOpen] = useState(false);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setPlanError(null);
    setAppliedSuccess(false);
    try {
      const res = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal,
          weightKg: Number(weightKg) || 75,
          heightCm: Number(heightCm) || 175,
          age: Number(age) || 26,
          gender,
          activityLevel,
          ketoMode,
          foodPreferences,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'نەتوانرا پلانی ڕۆژانە دروست بکرێت.');

      await onSaveAiPlan({
        goal,
        summaryKu: data.summaryKu,
        calorieTarget: data.calorieTarget,
        proteinTarget: data.proteinTarget,
        carbsTarget: data.carbsTarget,
        fatsTarget: data.fatsTarget,
        ketoNetCarbLimit: data.ketoNetCarbLimit ?? 25,
        hydrationTargetCups: data.hydrationTargetCups ?? 10,
        sleepHoursTarget: data.sleepHoursTarget ?? 8,
        mealsSchedule: data.mealsSchedule,
        workoutRoutine: data.workoutRoutine,
        tipsKu: data.tipsKu,
      });
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'هەڵەیەک ڕوویدا.');
    } finally {
      setGenerating(false);
    }
  };

  const sendChat = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || chatLoading) return;
    setChatInput('');
    setChatLoading(true);
    setChatError(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: chatMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          userContext: {
            goal: profile.goal,
            ketoMode: profile.ketoMode,
            weightKg: profile.weightKg,
            heightCm: profile.heightCm,
            calorieTarget: profile.calorieTarget,
            proteinTarget: profile.proteinTarget,
            todayCalories: todayStats.calories,
            todayProtein: todayStats.protein,
            todayNetCarbs: todayStats.netCarbs,
            waterCups: todayStats.waterCups,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'پەیوەندی بە یارمەتیدەرەوە سەرکەوتوو نەبوو.');
      await onSendChatMessage(clean, data.reply);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'هەڵەیەک لە گفتوگۆدا ڕوویدا.');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header + Sub-tabs */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">یارمەتیدەری تۆ</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ڕاهێنەری زیرەکی کوردی بۆ پلانی ژەمەکان، ماکرۆی کیتۆ و بەرنامەی هۆڵ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('planner')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'planner'
                ? 'bg-[#22D3EE] text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            دروستکردنی پلانی ڕۆژانە
          </button>
          <button
            type="button"
            onClick={() => setSubTab('chat')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'chat'
                ? 'bg-[#22D3EE] text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            گفتوگۆی ڕاستەوخۆ
          </button>
        </div>
      </div>

      {subTab === 'planner' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Form */}
          <form
            onSubmit={handleGeneratePlan}
            className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4 h-fit"
          >
            <h3 className="text-base font-bold text-white">زانیاری و ئامانجەکانت</h3>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 block">ئامانجی سەرەکی</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as GoalType)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              >
                {GOAL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.labelKu}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-slate-400 block">کێش (کگم)</span>
                <input
                  type="number"
                  min={25}
                  max={350}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400 block">باڵا (سم)</span>
                <input
                  type="number"
                  min={100}
                  max={250}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400 block">تەمەن</span>
                <input
                  type="number"
                  min={13}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono-num"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-slate-400 block">ڕەگەز</span>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as GenderType)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                >
                  <option value="male">نێر</option>
                  <option value="female">مێ</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400 block">ئاستی چالاکی</span>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                >
                  {ACTIVITY_OPTIONS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.labelKu}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={() => setKetoMode((k) => !k)}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                ketoMode
                  ? 'border-[#A3E635]/60 bg-[#A3E635]/10 text-[#A3E635]'
                  : 'border-slate-800 bg-slate-950 text-slate-300'
              }`}
            >
              <span>دۆخی کیتۆ (کاربۆهایدراتی ساف &lt; ٢٥گ)</span>
              <span>{ketoMode ? 'چالاکە' : 'ناچالاکە'}</span>
            </button>

            <label className="space-y-1 block">
              <span className="text-xs text-slate-400 block">حەزی خواردن یان مەرجی تایبەت</span>
              <textarea
                rows={2}
                value={foodPreferences}
                onChange={(e) => setFoodPreferences(e.target.value)}
                placeholder="بۆ نموونە: حەزم لە کەباب و مریشک و هێلکەیە، حەزم لە ماسی نییە..."
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500"
              />
            </label>

            {planError && <p className="text-xs text-rose-400">{planError}</p>}

            <button
              type="submit"
              disabled={generating}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#22D3EE] text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{generating ? 'خەریکی داڕشتنی پلانەکەتە...' : 'دروستکردنی پلانی تەواو'}</span>
            </button>
          </form>

          {/* Generated Plan Display */}
          <div className="lg:col-span-7 space-y-5">
            {!latestPlan ? (
              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-10 text-center space-y-3">
                <Bot className="w-10 h-10 text-[#22D3EE] mx-auto" />
                <h3 className="text-lg font-bold text-white">هێشتا پلانێکت دروست نەکردووە</h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                  زانیارییەکانت لە فۆڕمەکەدا پڕ بکەرەوە تا «یارمەتیدەری تۆ» خشتەی تەواوی ژەمەکان، ماکرۆکان و ڕاهێنانەکانت بە کوردی بۆ دروست بکات.
                </p>
              </div>
            ) : (
              <>
                {/* Summary & Targets */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-white">پوختەی پلانی ڕۆژانەت</h3>
                    <button
                      type="button"
                      onClick={async () => {
                        await onApplyPlanTargets(latestPlan);
                        setAppliedSuccess(true);
                      }}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{appliedSuccess ? 'چەسپێنرا!' : 'چەسپاندنی ئامانجەکان'}</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">{latestPlan.summaryKu}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                      <span className="text-[11px] text-slate-400 block">کالۆری</span>
                      <span className="text-lg font-bold text-[#A3E635] font-mono-num tabular-nums">
                        {latestPlan.calorieTarget}
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                      <span className="text-[11px] text-slate-400 block">پڕۆتین</span>
                      <span className="text-lg font-bold text-[#22D3EE] font-mono-num tabular-nums">
                        {latestPlan.proteinTarget}گ
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                      <span className="text-[11px] text-slate-400 block">کاربۆهایدرات</span>
                      <span className="text-lg font-bold text-emerald-400 font-mono-num tabular-nums">
                        {latestPlan.carbsTarget}گ
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                      <span className="text-[11px] text-slate-400 block">چەوری تەندروست</span>
                      <span className="text-lg font-bold text-[#FB923C] font-mono-num tabular-nums">
                        {latestPlan.fatsTarget}گ
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meal Schedule */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-3">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#A3E635]" />
                    <span>خشتەی ژەمەکانی ڕۆژانە</span>
                  </h3>
                  <div className="space-y-3">
                    {latestPlan.mealsSchedule.map((meal, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-xs text-slate-400">{meal.timeKu}</div>
                          <div className="text-sm font-bold text-white">{meal.titleKu}</div>
                          <p className="text-xs text-slate-300 leading-relaxed">{meal.itemsKu}</p>
                          <div className="text-[11px] text-slate-400 font-mono-num tabular-nums">
                            {meal.calories} کالۆری · پڕۆتین {meal.protein}گ · کاربی ساف{' '}
                            {Math.max(0, meal.carbs - meal.fiber)}گ · چەوری {meal.fats}گ
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onAddMealFromPlan({
                              ...meal,
                              mealType: mapMealType(meal.mealType),
                            })
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-[#A3E635] hover:text-slate-950 text-xs font-bold text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start"
                        >
                          + تۆمارکردن
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Workout Routine */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Dumbbell className="w-4 h-4 text-[#FB923C]" />
                      <span>بەرنامەی ڕاهێنانی هۆڵ</span>
                    </h3>
                    <button
                      type="button"
                      onClick={onGoToWorkout}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FB923C] text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                    >
                      کردنەوە لە تۆماری ڕاهێنان
                    </button>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {latestPlan.workoutRoutine.map((ex, i) => (
                      <div key={i} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-bold text-white">
                            ٠{i + 1}. {ex.exerciseKu}
                          </span>
                          <span className="text-xs font-mono-num tabular-nums text-[#FB923C] font-semibold whitespace-nowrap">
                            {ex.sets} سێت × {ex.reps} · پشوو {ex.restSeconds}چ
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {ex.muscleGroupKu} — {ex.formTipKu}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hydration, Sleep & Tips */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-slate-200">
                    <span className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-[#22D3EE]" />
                      ئامانجی ئاو: {latestPlan.hydrationTargetCups} پەرداخ
                    </span>
                    <span className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-[#A3E635]" />
                      ئامانجی خەو: {latestPlan.sleepHoursTarget} کاتژمێر
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pr-5">
                    {latestPlan.tipsKu.map((tip, i) => (
                      <li key={i} className="leading-relaxed">
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Live Kurdish AI Chat */
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 flex flex-col h-[620px]">
          <div className="p-4 border-b border-slate-800/80 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendChat(q)}
                className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-200 transition-colors cursor-pointer text-right"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {chatMessages.length === 0 && (
              <div className="text-center py-12 space-y-2">
                <Bot className="w-9 h-9 text-[#22D3EE] mx-auto" />
                <p className="text-sm font-semibold text-white">
                  سڵاو! من «یارمەتیدەری تۆ»م.
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  هەر پرسیارێکت لەسەر خواردن، ڕێجیمی کیتۆ، ژماردنی کالۆری یان ڕاهێنانی هۆڵ هەیە بە کوردی لێم بپرسە!
                </p>
              </div>
            )}

            {chatMessages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#A3E635] text-slate-950 font-medium rounded-br-sm'
                      : 'bg-slate-950/85 border border-slate-800 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex justify-end">
                <div className="rounded-2xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-xs text-slate-300 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#22D3EE]" />
                  <span>یارمەتیدەری تۆ خەریکی نووسینە...</span>
                </div>
              </div>
            )}
          </div>

          {chatError && (
            <div className="px-5 py-2 text-xs text-rose-400 border-t border-slate-800/80">
              {chatError}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat(chatInput);
            }}
            className="p-4 border-t border-slate-800/80 flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => setChatScannerOpen(true)}
              title="وێنەگرتن یان ناردنی وێنەی خواردن"
              className="min-h-[46px] min-w-[46px] px-3 rounded-xl border border-slate-700 bg-slate-800/90 text-[#A3E635] hover:border-[#A3E635] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-bold">وێنەی خواردن</span>
            </button>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="پرسیارەکەت بنووسە بۆ یارمەتیدەری تۆ..."
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE]"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="min-h-[46px] px-5 rounded-xl bg-[#22D3EE] text-slate-950 font-bold text-xs flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>ناردن</span>
            </button>
          </form>
        </div>
      )}

      <CameraFoodScanner
        isOpen={chatScannerOpen}
        onClose={() => setChatScannerOpen(false)}
        actionButtonLabelKu="ناردنی شیکردنەوە بۆ گفتوگۆ و تۆمارکردن"
        onResultReady={async (res: AnalyzedFoodPhotoResult) => {
          const net = Math.max(0, Math.round(res.carbs - res.fiber));
          const userSummary = `وێنەی خواردنم نارد بۆ شیکردنەوە: ${res.nameKu}`;
          const aiSummary = `شیکردنەوەی وێنەی خواردنەکەت تەواوبوو:\n• خواردن: ${res.nameKu} (${res.servingLabel})\n• پێکهاتەکان: ${res.ingredientsKu.join('، ')}\n• کالۆری: ${Math.round(res.calories)} | پڕۆتین: ${Math.round(res.protein)}گ | کاربی ساف: ${net}گ | چەوری: ${Math.round(res.fats)}گ\n• بۆ کیتۆ: ${res.ketoVerdictKu}`;
          await onSendChatMessage(userSummary, aiSummary);
          await onAddMealFromPlan({
            mealType: 'lunch',
            timeKu: 'ئێستا',
            titleKu: res.nameKu,
            itemsKu: res.servingLabel,
            calories: res.calories,
            protein: res.protein,
            carbs: res.carbs,
            fiber: res.fiber,
            fats: res.fats,
            prepTipKu: res.ketoVerdictKu,
          });
        }}
      />
    </motion.div>
  );
};
