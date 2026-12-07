import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Plus, Trash2, Sparkles, Loader2, Flame, Camera } from 'lucide-react';
import { MealEntry, MealType, FoodItemTemplate } from '../types/fitness';
import { KURDISH_FOOD_DB, MEAL_TYPE_LABELS } from '../data/kurdishFoods';
import { CameraFoodScanner, AnalyzedFoodPhotoResult } from './CameraFoodScanner';

interface FoodLoggerViewProps {
  todayMeals: MealEntry[];
  ketoMode: boolean;
  onAddMeal: (entry: Omit<MealEntry, 'id' | 'ownerId' | 'dateKey' | 'createdAt'>) => Promise<void>;
  onDeleteMeal: (id: string) => Promise<void>;
}

export const FoodLoggerView: React.FC<FoodLoggerViewProps> = ({
  todayMeals,
  ketoMode,
  onAddMeal,
  onDeleteMeal,
}) => {
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyKetoFilter, setOnlyKetoFilter] = useState(ketoMode);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Smart AI food estimation
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    nameKu: string;
    servingLabel: string;
    calories: number;
    protein: number;
    carbs: number;
    fiber: number;
    fats: number;
  } | null>(null);

  // Manual entry toggle
  const [showManual, setShowManual] = useState(false);
  const [manualForm, setManualForm] = useState({
    nameKu: '',
    servingLabel: '١ قاپ',
    calories: '300',
    protein: '25',
    carbs: '10',
    fiber: '2',
    fats: '15',
  });

  const filteredFoods = useMemo(() => {
    return KURDISH_FOOD_DB.filter((item) => {
      if (onlyKetoFilter && !item.ketoFriendly) return false;
      if (!searchQuery.trim()) return true;
      return (
        item.nameKu.includes(searchQuery.trim()) ||
        item.categoryKu.includes(searchQuery.trim())
      );
    });
  }, [searchQuery, onlyKetoFilter]);

  const handleQuickAdd = async (food: FoodItemTemplate) => {
    setAddingId(food.id);
    try {
      await onAddMeal({
        mealType: selectedMealType,
        nameKu: food.nameKu,
        servingLabel: food.servingLabel,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fiber: food.fiber,
        fats: food.fats,
      });
    } finally {
      setAddingId(null);
    }
  };

  const handleAiAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    try {
      const res = await fetch('/api/ai/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: aiQuery.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'هەڵە لە هەژمارکردندا ڕوویدا.');
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'نەتوانرا خواردنەکە هەژمار بکرێت.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.nameKu.trim()) return;
    await onAddMeal({
      mealType: selectedMealType,
      nameKu: manualForm.nameKu.trim(),
      servingLabel: manualForm.servingLabel.trim() || '١ ژەم',
      calories: Number(manualForm.calories) || 0,
      protein: Number(manualForm.protein) || 0,
      carbs: Number(manualForm.carbs) || 0,
      fiber: Number(manualForm.fiber) || 0,
      fats: Number(manualForm.fats) || 0,
    });
    setManualForm({
      nameKu: '',
      servingLabel: '١ قاپ',
      calories: '300',
      protein: '25',
      carbs: '10',
      fiber: '2',
      fats: '15',
    });
    setShowManual(false);
  };

  const groupedMeals = useMemo(() => {
    const map: Record<MealType, MealEntry[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    };
    for (const m of todayMeals) {
      map[m.mealType]?.push(m);
    }
    return map;
  }, [todayMeals]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Meal Category Segmented Bar */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">تۆماری خواردن و کالۆری</h2>
          <p className="text-xs text-slate-400 mt-0.5">ژەمەکە هەڵبژێرە و خواردنە کوردی و جیهانییەکان زیاد بکە</p>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((mType) => (
            <button
              key={mType}
              type="button"
              onClick={() => setSelectedMealType(mType)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                selectedMealType === mType
                  ? 'bg-[#A3E635] text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {MEAL_TYPE_LABELS[mType]}
            </button>
          ))}
        </div>
      </div>

      {/* Smart Kurdish AI Food Estimator + Live Camera Scanner */}
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#22D3EE]" />
              <span>هەژمارکردنی زیرەکی هەر خواردنێک بە «یارمەتیدەری تۆ»</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              ناوەکەی بنووسە یان وێنەی قاپەکەت بە کامێرا بگرە بۆ شیکردنەوەی پێکهاتە و کالۆری
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#A3E635] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>وێنەگرتن بە کامێرا</span>
          </button>
        </div>

        <form onSubmit={handleAiAnalyze} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="ناوی خواردن و بڕەکەی بنووسە..."
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE]"
          />
          <button
            type="submit"
            disabled={aiLoading || !aiQuery.trim()}
            className="min-h-[44px] px-5 rounded-xl bg-[#22D3EE] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{aiLoading ? 'خەریکی هەژمارکردنە...' : 'هەژمارکردن'}</span>
          </button>
        </form>

        {aiError && <p className="text-xs text-rose-400">{aiError}</p>}

        {aiResult && (
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-white">{aiResult.nameKu}</div>
              <div className="text-xs text-slate-400">
                {aiResult.servingLabel} · کالۆری: {aiResult.calories} · پڕۆتین: {aiResult.protein}گ · کارب: {aiResult.carbs}گ (ڕیشاڵ {aiResult.fiber}گ) · چەوری: {aiResult.fats}گ
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await onAddMeal({ mealType: selectedMealType, ...aiResult });
                setAiResult(null);
                setAiQuery('');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              + زیادکردن بۆ {MEAL_TYPE_LABELS[selectedMealType]}
            </button>
          </div>
        )}
      </div>

      {/* Main 2-Column Food Library + Today's Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kurdish Food Database */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-white">بنکەی خواردنە کوردی و تەندروستەکان</h3>
            <button
              type="button"
              onClick={() => setShowManual((p) => !p)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
            >
              {showManual ? 'داخستنی فۆڕمی دەستی' : '+ خواردنی دەستی'}
            </button>
          </div>

          {showManual && (
            <form onSubmit={handleSaveManual} className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="ناوی خواردن"
                  value={manualForm.nameKu}
                  onChange={(e) => setManualForm({ ...manualForm, nameKu: e.target.value })}
                  className="min-h-[42px] px-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="بڕ (بۆ نموونە: ١ قاپ)"
                  value={manualForm.servingLabel}
                  onChange={(e) => setManualForm({ ...manualForm, servingLabel: e.target.value })}
                  className="min-h-[42px] px-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { key: 'calories', label: 'کالۆری' },
                  { key: 'protein', label: 'پڕۆتین (گ)' },
                  { key: 'carbs', label: 'کارب (گ)' },
                  { key: 'fiber', label: 'ڕیشاڵ (گ)' },
                  { key: 'fats', label: 'چەوری (گ)' },
                ].map((f) => (
                  <label key={f.key} className="block space-y-1">
                    <span className="text-[11px] text-slate-400">{f.label}</span>
                    <input
                      type="number"
                      min={0}
                      value={manualForm[f.key as keyof typeof manualForm]}
                      onChange={(e) => setManualForm({ ...manualForm, [f.key]: e.target.value })}
                      className="w-full min-h-[40px] px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono-num"
                    />
                  </label>
                ))}
              </div>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs cursor-pointer"
              >
                پاشەکەوتکردن لە {MEAL_TYPE_LABELS[selectedMealType]}
              </button>
            </form>
          )}

          {/* Search & Keto Filter */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="گەڕان بۆ خواردن (کەباب، هێلکە، ماست...)"
                className="w-full min-h-[42px] pr-10 pl-3 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#A3E635]"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyKetoFilter((p) => !p)}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                onlyKetoFilter
                  ? 'border-[#A3E635]/60 bg-[#A3E635]/15 text-[#A3E635]'
                  : 'border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>تەنها گونجاو بۆ کیتۆ</span>
            </button>
          </div>

          {/* Food List */}
          <div className="divide-y divide-slate-800/80 max-h-[540px] overflow-y-auto pl-1">
            {filteredFoods.map((food) => {
              const net = Math.max(0, food.carbs - food.fiber);
              return (
                <motion.div
                  key={food.id}
                  whileHover={{ x: -2 }}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={food.imageUrl || '/src/assets/images/meal_keto_plate_1796592895464.jpg'}
                      alt={food.nameKu}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-slate-800 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-bold text-white truncate">{food.nameKu}</div>
                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 font-mono-num tabular-nums">
                        <span>{food.servingLabel}</span>
                        <span>·</span>
                        <span className="text-[#A3E635] font-semibold">{food.calories} کالۆری</span>
                        <span>·</span>
                        <span>پڕۆتین {food.protein}گ</span>
                        <span>·</span>
                        <span>کاربی ساف {net}گ</span>
                        <span>·</span>
                        <span>چەوری {food.fats}گ</span>
                      </div>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    disabled={addingId === food.id}
                    onClick={() => handleQuickAdd(food)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-[#A3E635] hover:text-slate-950 text-slate-200 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>زیادکردن</span>
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Today's Logged Meals by Category */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-5">
          <h3 className="text-base font-bold text-white">تۆماری ژەمەکانی ئەمڕۆ</h3>

          <div className="space-y-4">
            {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((mType) => {
              const list = groupedMeals[mType];
              const subCal = list.reduce((s, x) => s + x.calories, 0);
              return (
                <div key={mType} className="space-y-2 pb-3 border-b border-slate-800/70 last:border-b-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{MEAL_TYPE_LABELS[mType]}</span>
                    <span className="text-slate-400 font-mono-num tabular-nums">{subCal} کالۆری</span>
                  </div>

                  {list.length === 0 ? (
                    <p className="text-xs text-slate-500">هیچ خواردنێک تۆمار نەکراوە</p>
                  ) : (
                    <div className="space-y-2">
                      {list.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl bg-slate-950/60 border border-slate-800/80 px-3 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{entry.nameKu}</div>
                            <div className="text-[11px] text-slate-400 font-mono-num tabular-nums mt-0.5">
                              {entry.calories} کالۆری · پ {entry.protein}گ · ک.ساف {Math.max(0, entry.carbs - entry.fiber)}گ · چ {entry.fats}گ
                            </div>
                          </div>
                          {entry.id && (
                            <button
                              type="button"
                              onClick={() => onDeleteMeal(entry.id!)}
                              aria-label="سڕینەوەی خواردن"
                              className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <CameraFoodScanner
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        actionButtonLabelKu={`زیادکردن بۆ ${MEAL_TYPE_LABELS[selectedMealType]}`}
        onResultReady={async (res: AnalyzedFoodPhotoResult) => {
          await onAddMeal({
            mealType: selectedMealType,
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
