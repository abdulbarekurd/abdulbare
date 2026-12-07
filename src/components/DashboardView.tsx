import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Flame,
  Bot,
  Utensils,
  Dumbbell,
  Moon,
  CheckCircle2,
  Circle,
  Zap,
  ArrowLeft,
  Camera,
  Plus,
} from 'lucide-react';
import { AppTab, DailyLog, MascotMood, MealEntry, UserProfile } from '../types/fitness';
import { GOAL_OPTIONS, KURDISH_FOOD_DB, MEAL_TYPE_LABELS } from '../data/kurdishFoods';
import { MacroRings } from './MacroRings';
import { WaterGlassWidget } from './WaterGlassWidget';
import { CameraFoodScanner, AnalyzedFoodPhotoResult } from './CameraFoodScanner';
import { BeforeAfterMascotCard } from './BeforeAfterMascotCard';

interface DashboardViewProps {
  profile: UserProfile;
  dailyLog: DailyLog;
  todayMeals: MealEntry[];
  onToggleKetoMode: () => void;
  onUpdateWater: (cups: number) => void;
  onUpdateHabits: (partial: Partial<Pick<DailyLog, 'sleepHours' | 'workoutCompleted' | 'ketoCompliant'>>) => void;
  onQuickAddMeal: (entry: Omit<MealEntry, 'id' | 'ownerId' | 'dateKey' | 'createdAt'>) => Promise<void>;
  onNavigate: (tab: AppTab) => void;
  onTriggerMascot: (mood: MascotMood, text?: string) => void;
}

const FEATURED_GALLERY_IDS = ['kebab_lamb', 'eggs_olive_oil', 'grilled_fish_shaboot', 'fattoush_no_bread'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  dailyLog,
  todayMeals,
  onToggleKetoMode,
  onUpdateWater,
  onUpdateHabits,
  onQuickAddMeal,
  onNavigate,
  onTriggerMascot,
}) => {
  const [scannerOpen, setScannerOpen] = useState(false);

  const totals = todayMeals.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fiber: acc.fiber + item.fiber,
      fats: acc.fats + item.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fiber: 0, fats: 0 }
  );

  const netCarbs = Math.max(0, totals.carbs - totals.fiber);
  const goalLabel = GOAL_OPTIONS.find((g) => g.value === profile.goal)?.labelKu ?? 'ئامانجی تەندروستی';

  const featuredMeals = KURDISH_FOOD_DB.filter((f) => FEATURED_GALLERY_IDS.includes(f.id));

  const ketoStatus =
    netCarbs <= 20
      ? { label: 'لە کیتۆسیسی تەواودایت', tone: 'text-[#A3E635]', desc: 'جەستەت ئێستا بە شێوەیەکی سەرەکی چەوری دەسووتێنێت.' }
      : netCarbs <= 30
      ? { label: 'نزیکی سنووری کیتۆیت', tone: 'text-[#FB923C]', desc: 'ئاگاداری کاربۆهایدرات بە لە ژەمەکانی داهاتوودا.' }
      : { label: 'سنووری کیتۆ تێپەڕی', tone: 'text-rose-400', desc: 'پیاسەیەکی خێرا یان خواردنەوەی ئاو یارمەتیت دەدات زوو بگەڕێیتەوە.' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Welcome & Keto Mode Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{goalLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num tabular-nums text-[#FB923C] font-semibold flex items-center gap-1">
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                <Flame className="w-3.5 h-3.5" />
              </motion.span>
              <span>زنجیرەی ڕۆژانە: {profile.streakDays} ڕۆژ</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            سڵاو، {profile.displayName}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            پوختەی خۆراک، ئاو و چالاکیی ئەمڕۆت بە وردی لە خوارەوەیە. هەر هەنگاوێک تۆمار بکە بۆ پاراستنی زنجیرەکەت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              onToggleKetoMode();
              if (!profile.ketoMode) {
                onTriggerMascot('burger_panic', 'دۆخی کیتۆ چالاککرا! تکایە سەموون و شەکر دوور بخەرەوە! 🥑🔥');
              } else {
                onTriggerMascot('idle', 'دۆخی هاوسەنگ چالاککرا! کاربۆهایدراتی تەندروست ئاساییە 💪');
              }
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              profile.ketoMode
                ? 'border-[#A3E635]/60 bg-[#A3E635]/15 text-[#A3E635]'
                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>{profile.ketoMode ? 'دۆخی کیتۆ: چالاکە' : 'چالاککردنی دۆخی کیتۆ'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate('ai')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#22D3EE] text-slate-950 font-bold text-xs flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <Bot className="w-4 h-4" />
            <span>یارمەتیدەری تۆ</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Macro Rings */}
      <MacroRings
        calories={totals.calories}
        calorieTarget={profile.calorieTarget}
        protein={totals.protein}
        proteinTarget={profile.proteinTarget}
        carbsOrNet={profile.ketoMode ? netCarbs : totals.carbs}
        carbsTarget={profile.carbsTarget}
        fats={totals.fats}
        fatsTarget={profile.fatsTarget}
        ketoMode={profile.ketoMode}
      />

      {/* Keto Status Strip */}
      {profile.ketoMode && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              <Zap className={`w-5 h-5 mt-0.5 shrink-0 ${ketoStatus.tone}`} />
            </motion.div>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className={ketoStatus.tone}>{ketoStatus.label}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-300 font-mono-num tabular-nums">
                  کاربی ساف: {Math.round(netCarbs)} گرام (کۆی کارب {Math.round(totals.carbs)}گ - ڕیشاڵ {Math.round(totals.fiber)}گ)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{ketoStatus.desc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('food')}
            className="text-xs font-semibold text-[#A3E635] hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0"
          >
            <span>زیادکردنی خواردنی کیتۆ</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Interactive Before & After Mascot Transformation (150 kg -> 60 kg) */}
      <BeforeAfterMascotCard
        mascotStyle={profile.mascotStyle}
        mascotColor={profile.mascotColor}
        onAngryClick={onTriggerMascot}
      />

      {/* Featured Visual Kurdish & Keto Food Gallery */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">ژەمە پێشنیارکراوە وێنەدارەکان</h3>
          <button
            type="button"
            onClick={() => onNavigate('food')}
            className="text-xs font-semibold text-[#22D3EE] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>هەموو خواردنەکان</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredMeals.map((food, idx) => (
            <motion.div
              key={food.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-slate-800/90 bg-slate-900/75 overflow-hidden flex flex-col justify-between group"
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={food.imageUrl || '/src/assets/images/meal_keto_plate_1796592895464.jpg'}
                  alt={food.nameKu}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-2.5 right-3 left-3 flex items-center justify-between text-xs font-mono-num tabular-nums">
                  <span className="font-extrabold text-[#A3E635]">{food.calories} کالۆری</span>
                  <span className="text-slate-200">پڕۆتین {food.protein}گ</span>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-2 leading-relaxed">
                    {food.nameKu}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">{food.servingLabel}</p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    onQuickAddMeal({
                      mealType: 'lunch',
                      nameKu: food.nameKu,
                      servingLabel: food.servingLabel,
                      calories: food.calories,
                      protein: food.protein,
                      carbs: food.carbs,
                      fiber: food.fiber,
                      fats: food.fats,
                    })
                  }
                  className="w-full min-h-[38px] rounded-xl bg-slate-800 hover:bg-[#A3E635] hover:text-slate-950 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>زیادکردنی خێرا</span>
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Water + Habits */}
        <div className="lg:col-span-5 space-y-6">
          <WaterGlassWidget
            cups={dailyLog.waterCups}
            targetCups={profile.waterTargetCups}
            onChangeCups={onUpdateWater}
          />

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md p-5 space-y-4">
            <h3 className="text-base font-bold text-white">خووەکانی ئەمڕۆ و خەو</h3>

            <div className="space-y-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onUpdateHabits({ workoutCompleted: !dailyLog.workoutCompleted })}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/50 hover:border-slate-700 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="text-sm text-slate-200 flex items-center gap-2.5">
                  <Dumbbell className="w-4 h-4 text-[#FB923C]" />
                  <span>ڕاهێنانی هۆڵی ئەمڕۆ تەواوبوو</span>
                </span>
                {dailyLog.workoutCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-[#A3E635]" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-600" />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onUpdateHabits({ ketoCompliant: !dailyLog.ketoCompliant })}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/50 hover:border-slate-700 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="text-sm text-slate-200 flex items-center gap-2.5">
                  <Flame className="w-4 h-4 text-[#A3E635]" />
                  <span>پابەندبوون بە بێ شەکر و سەموون</span>
                </span>
                {dailyLog.ketoCompliant ? (
                  <CheckCircle2 className="w-5 h-5 text-[#A3E635]" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-600" />
                )}
              </motion.button>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-200">
                <Moon className="w-4 h-4 text-[#22D3EE]" />
                <span>کاتژمێری خەو</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateHabits({ sleepHours: Math.max(0, Number((dailyLog.sleepHours - 0.5).toFixed(1))) })}
                  className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="w-16 text-center text-sm font-bold text-white font-mono-num tabular-nums">
                  {dailyLog.sleepHours} کاتژمێر
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateHabits({ sleepHours: Math.min(24, Number((dailyLog.sleepHours + 0.5).toFixed(1))) })}
                  className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Meals Preview & Quick Workout Visual Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md overflow-hidden">
            <div className="relative h-40 overflow-hidden">
              <img
                src="/src/assets/images/meal_keto_plate_1796592895464.jpg"
                alt="ژەمی تەندروست و کیتۆ"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="absolute bottom-4 right-5 left-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#A3E635]" />
                    <span>ژەمە تۆمارکراوەکانی ئەمڕۆ</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5 font-mono-num tabular-nums">
                    {todayMeals.length} خواردن تۆمارکراوە · {Math.round(totals.calories)} کالۆری
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setScannerOpen(true)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-[#22D3EE] hover:border-[#22D3EE] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    <span>وێنەگرتن</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onNavigate('food')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                  >
                    + تۆمارکردنی ژەم
                  </motion.button>
                </div>
              </div>
            </div>

            <div className="p-5">
              {todayMeals.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-slate-400">
                    هێشتا هیچ ژەمێکت بۆ ئەمڕۆ تۆمار نەکردووە.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('food')}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer"
                  >
                    بڕۆ بۆ لیستی خواردنە کوردییەکان
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/80">
                  {todayMeals.slice(0, 5).map((meal) => (
                    <div
                      key={meal.id}
                      className="py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{meal.nameKu}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {MEAL_TYPE_LABELS[meal.mealType]} · {meal.servingLabel}
                        </div>
                      </div>
                      <div className="text-left shrink-0 font-mono-num tabular-nums">
                        <div className="font-bold text-[#A3E635]">{meal.calories} کالۆری</div>
                        <div className="text-[11px] text-slate-400">
                          پڕۆتین {meal.protein}گ · کاربی ساف {Math.max(0, meal.carbs - meal.fiber)}گ
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Gym Visual Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-4 relative min-h-[120px]">
              <img
                src="/src/assets/images/workout_push_chest_1796630939719.jpg"
                alt="ڕاهێنانی هۆڵ"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-8 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-[#FB923C]" />
                  <span>ئامادەیت بۆ ڕاهێنانی هۆڵ؟</span>
                </h3>
                <p className="text-xs text-slate-400">
                  کاتژمێری پشوو، سێت و کێشەکان تۆمار بکە و لە کاتی ڕیکۆردی نوێدا ئاهەنگ بگێڕە.
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('workout')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FB923C] text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                دەستپێکردنی ڕاهێنان
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <CameraFoodScanner
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        actionButtonLabelKu="تۆمارکردن لە ژەمەکانی ئەمڕۆ"
        onResultReady={async (res: AnalyzedFoodPhotoResult) => {
          await onQuickAddMeal({
            mealType: 'lunch',
            nameKu: res.nameKu,
            servingLabel: res.servingLabel,
            calories: res.calories,
            protein: res.protein,
            carbs: res.carbs,
            fiber: res.fiber,
            fats: res.fats,
          });
        }}
      />
    </motion.div>
  );
};
