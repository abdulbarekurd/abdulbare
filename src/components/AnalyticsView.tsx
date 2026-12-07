import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Scale, TrendingDown, Flame, Trophy, Dumbbell } from 'lucide-react';
import { DailyLog, MealEntry, UserProfile, WorkoutLog } from '../types/fitness';

interface AnalyticsViewProps {
  profile: UserProfile;
  todayLog: DailyLog;
  recentLogs: DailyLog[];
  recentMeals: MealEntry[];
  recentWorkouts: WorkoutLog[];
  onSaveMeasurements: (weightKg: number, waistCm?: number) => Promise<void>;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  profile,
  todayLog,
  recentLogs,
  recentMeals,
  recentWorkouts,
  onSaveMeasurements,
}) => {
  const [weightInput, setWeightInput] = useState(String(todayLog.weightKg || profile.weightKg));
  const [waistInput, setWaistInput] = useState(todayLog.waistCm ? String(todayLog.waistCm) : '');
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightInput);
    if (!w || w < 25 || w > 350) return;
    setSaving(true);
    setSavedNote(false);
    try {
      const waist = waistInput.trim() ? Number(waistInput) : undefined;
      await onSaveMeasurements(w, waist);
      setSavedNote(true);
    } finally {
      setSaving(false);
    }
  };

  // Weight points for SVG chart
  const weightSeries = useMemo(() => {
    const pts = recentLogs.filter((l) => l.weightKg > 0);
    if (pts.length === 0) {
      return [{ dateKey: todayLog.dateKey, weightKg: profile.weightKg }];
    }
    return pts;
  }, [recentLogs, todayLog.dateKey, profile.weightKg]);

  const minW = Math.min(...weightSeries.map((p) => p.weightKg)) - 2;
  const maxW = Math.max(...weightSeries.map((p) => p.weightKg)) + 2;
  const wSpan = Math.max(1, maxW - minW);

  const svgPoints = weightSeries
    .map((pt, idx) => {
      const x =
        weightSeries.length === 1
          ? 240
          : 28 + (idx / (weightSeries.length - 1)) * 424;
      const y = 135 - ((pt.weightKg - minW) / wSpan) * 105;
      return { x, y, ...pt };
    });

  const polylineStr = svgPoints.map((p) => `${p.x},${p.y}`).join(' ');

  // Calorie Consistency for last 7 days
  const last7Calories = useMemo(() => {
    const days: { dateKey: string; label: string; calories: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cal = recentMeals
        .filter((m) => m.dateKey === key)
        .reduce((s, m) => s + m.calories, 0);
      days.push({
        dateKey: key,
        label: key.slice(5),
        calories: cal,
      });
    }
    return days;
  }, [recentMeals]);

  const maxCal = Math.max(profile.calorieTarget * 1.15, ...last7Calories.map((d) => d.calories), 1000);
  const totalVolume = recentWorkouts.reduce((s, w) => s + w.totalVolumeKg, 0);
  const prCount = recentWorkouts.filter((w) => w.isPR).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 space-y-1"
        >
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[#A3E635]" />
            <span>کێشی ئێستا</span>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono-num tabular-nums">
            {profile.weightKg} کگم
          </div>
        </motion.div>
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 space-y-1"
        >
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
            <span>زنجیرەی چالاکی</span>
          </div>
          <div className="text-2xl font-extrabold text-[#FB923C] font-mono-num tabular-nums">
            {profile.streakDays} ڕۆژ
          </div>
        </motion.div>
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 space-y-1"
        >
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Dumbbell className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>کۆی ڕاهێنانەکان</span>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono-num tabular-nums">
            {recentWorkouts.length} · {totalVolume.toLocaleString()} کگم
          </div>
        </motion.div>
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 space-y-1"
        >
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>ڕیکۆردی کەسی (PR)</span>
          </div>
          <div className="text-2xl font-extrabold text-amber-300 font-mono-num tabular-nums">
            {prCount} جار
          </div>
        </motion.div>
      </div>

      {/* Measurements Logger + Weight Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4"
        >
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[#A3E635]" />
            <span>تۆمارکردنی کێش و پێوانەی جەستە</span>
          </h3>

          <label className="space-y-1 block">
            <span className="text-xs text-slate-400 block">کێشی ئەمڕۆ (کگم)</span>
            <input
              type="number"
              step="0.1"
              min={25}
              max={350}
              required
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono-num tabular-nums"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs text-slate-400 block">پانی کەمەر (سم — ئارەزوومەندانە)</span>
            <input
              type="number"
              step="0.5"
              min={30}
              max={250}
              value={waistInput}
              onChange={(e) => setWaistInput(e.target.value)}
              placeholder="بۆ نموونە: ٨٤"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono-num tabular-nums"
            />
          </label>

          {savedNote && (
            <p className="text-xs text-[#A3E635] font-semibold">پێوانەکانی ئەمڕۆ تۆمارکران!</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[44px] rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
          >
            {saving ? 'پاشەکەوت دەکرێت...' : 'تۆمارکردنی پێوانە'}
          </button>
        </form>

        {/* SVG Weight Trend Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">ڕەوتی گۆڕانی کێش</h3>
            <span className="text-xs text-slate-400 font-mono-num tabular-nums">
              دوایین {weightSeries.length} تۆمار
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 480 165" className="w-full min-w-[360px] h-48">
              <line x1="20" y1="30" x2="460" y2="30" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
              <line x1="20" y1="82" x2="460" y2="82" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
              <line x1="20" y1="135" x2="460" y2="135" stroke="rgba(148,163,184,0.18)" />

              {svgPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#A3E635"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineStr}
                />
              )}

              {svgPoints.map((pt) => (
                <g key={pt.dateKey}>
                  <circle cx={pt.x} cy={pt.y} r="5" fill="#080B10" stroke="#A3E635" strokeWidth="2.5" />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.weightKg}
                  </text>
                  <text
                    x={pt.x}
                    y="155"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.dateKey.slice(5)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* 7-Day Calorie Consistency */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-base font-bold text-white">ڕێکوپێکی کالۆری لە ٧ ڕۆژی ڕابردوودا</h3>
          <span className="text-xs text-slate-400 font-mono-num tabular-nums">
            ئامانج: {profile.calorieTarget} کالۆری / ڕۆژ
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
          {last7Calories.map((day) => {
            const pct = Math.min(100, Math.round((day.calories / maxCal) * 100));
            const over = day.calories > profile.calorieTarget;
            return (
              <div key={day.dateKey} className="flex flex-col items-center justify-end h-full gap-2">
                <span className="text-[10px] text-slate-300 font-mono-num tabular-nums">
                  {day.calories > 0 ? day.calories : '—'}
                </span>
                <div className="w-full max-w-[44px] h-28 rounded-xl bg-slate-950/80 border border-slate-800 flex items-end overflow-hidden p-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(day.calories > 0 ? 8 : 0, pct)}%` }}
                    transition={{ duration: 0.5 }}
                    className={`w-full rounded-lg ${
                      over ? 'bg-rose-400' : 'bg-[#22D3EE]'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-mono-num tabular-nums">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
