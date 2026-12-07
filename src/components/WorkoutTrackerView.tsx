import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Dumbbell,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Check,
  Trophy,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  AiPlan,
  MascotMood,
  WorkoutExerciseSession,
  WorkoutLog,
} from '../types/fitness';
import { WORKOUT_PROGRAMS, RawWorkoutProgram } from '../data/kurdishFoods';

interface WorkoutTrackerViewProps {
  latestAiPlan: AiPlan | null;
  recentWorkouts: WorkoutLog[];
  onCompleteWorkout: (payload: {
    titleKu: string;
    durationSec: number;
    totalVolumeKg: number;
    completedSets: number;
    exercisesCount: number;
    isPR: boolean;
  }) => Promise<void>;
  onTriggerMascot: (mood: MascotMood, text?: string) => void;
}

function programToSession(prog: RawWorkoutProgram): WorkoutExerciseSession[] {
  return prog.exercises.map((ex) => ({
    id: ex.id,
    nameKu: ex.nameKu,
    muscleGroupKu: ex.muscleGroupKu,
    targetReps: ex.targetReps,
    restSeconds: ex.restSeconds,
    formTipKu: ex.formTipKu,
    sets: Array.from({ length: ex.defaultSets }, (_, i) => ({
      id: `${ex.id}_s${i + 1}`,
      weightKg: ex.defaultWeightKg,
      reps: 10,
      completed: false,
    })),
  }));
}

export const WorkoutTrackerView: React.FC<WorkoutTrackerViewProps> = ({
  latestAiPlan,
  recentWorkouts,
  onCompleteWorkout,
  onTriggerMascot,
}) => {
  const [selectedProgramId, setSelectedProgramId] = useState<string>(WORKOUT_PROGRAMS[0].id);
  const [sessionTitle, setSessionTitle] = useState<string>(WORKOUT_PROGRAMS[0].titleKu);
  const [exercises, setExercises] = useState<WorkoutExerciseSession[]>(() =>
    programToSession(WORKOUT_PROGRAMS[0])
  );

  // Live Workout Stopwatch
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Rest Countdown Timer
  const [restRemaining, setRestRemaining] = useState(0);
  const [restInitial, setRestInitial] = useState(90);

  // PR flag & saving state
  const [isPR, setIsPR] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          onTriggerMascot('dramatic_squat', 'کاتی پشوو تەواوبوو! هەستە بۆ سێتی داهاتوو! 💪🔥');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining, onTriggerMascot]);

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const selectProgram = (prog: RawWorkoutProgram) => {
    setSelectedProgramId(prog.id);
    setSessionTitle(prog.titleKu);
    setExercises(programToSession(prog));
    setElapsedSec(0);
    setTimerRunning(false);
    setSavedBanner(null);
  };

  const loadAiWorkout = () => {
    if (!latestAiPlan?.workoutRoutine?.length) return;
    setSelectedProgramId('ai_plan');
    setSessionTitle('ڕاهێنانی تایبەتی یارمەتیدەری تۆ');
    setExercises(
      latestAiPlan.workoutRoutine.map((ex, idx) => ({
        id: `ai_ex_${idx}`,
        nameKu: ex.exerciseKu,
        muscleGroupKu: ex.muscleGroupKu,
        targetReps: ex.reps,
        restSeconds: ex.restSeconds || 75,
        formTipKu: ex.formTipKu,
        sets: Array.from({ length: Math.min(8, Math.max(1, ex.sets || 3)) }, (_, sIdx) => ({
          id: `ai_ex_${idx}_s${sIdx}`,
          weightKg: 20,
          reps: 10,
          completed: false,
        })),
      }))
    );
    setElapsedSec(0);
    setTimerRunning(false);
    setSavedBanner(null);
  };

  const toggleSetComplete = (exId: string, setId: string, restSec: number) => {
    if (!timerRunning) setTimerRunning(true);
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => {
            if (s.id !== setId) return s;
            const nextDone = !s.completed;
            if (nextDone) {
              setRestInitial(restSec);
              setRestRemaining(restSec);
            }
            return { ...s, completed: nextDone };
          }),
        };
      })
    );
  };

  const updateSetValue = (
    exId: string,
    setId: string,
    field: 'weightKg' | 'reps',
    val: number
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.id === setId ? { ...s, [field]: Math.max(0, val) } : s
          ),
        };
      })
    );
  };

  const addSetToExercise = (exId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId || ex.sets.length >= 10) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `${ex.id}_s${Date.now()}`,
              weightKg: last?.weightKg ?? 20,
              reps: last?.reps ?? 10,
              completed: false,
            },
          ],
        };
      })
    );
  };

  const completedSetsCount = exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );

  const totalVolumeKg = exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets
        .filter((s) => s.completed)
        .reduce((sSum, s) => sSum + s.weightKg * s.reps, 0),
    0
  );

  const handleFinishWorkout = async () => {
    setSaving(true);
    try {
      await onCompleteWorkout({
        titleKu: sessionTitle,
        durationSec: elapsedSec,
        totalVolumeKg,
        completedSets: completedSetsCount,
        exercisesCount: exercises.length,
        isPR,
      });
      setTimerRunning(false);
      setRestRemaining(0);
      if (isPR || completedSetsCount >= 6) {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
        });
        onTriggerMascot(
          'pr_celebration',
          isPR
            ? 'ڕیکۆردی کەسی نوێ! ئافەرین پاڵەوان، هەموو هۆڵەکە شاهیدی هێزتە! 🎉🏆'
            : 'ڕاهێنانێکی نایاب بوو! ئاو و پڕۆتین لەبیر مەکە! 💪🎊'
        );
      }
      setSavedBanner('ڕاهێنانەکەت بە سەرکەوتوویی تۆمارکرا!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Top Visual Banner + Live Timers */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative min-h-[190px]">
          <img
            src={
              WORKOUT_PROGRAMS.find((p) => p.id === selectedProgramId)?.imageUrl ||
              '/src/assets/images/workout_strength_rack_1796592895088.jpg'
            }
            alt="ئامێری ڕاهێنانی هۆڵ"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-opacity duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
          <div className="absolute bottom-4 right-5 left-5">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-[#FB923C]" />
              <span>تۆماری ڕاهێنانی ڕاستەوخۆ</span>
            </h2>
            <p className="text-xs text-slate-300 mt-1">{sessionTitle}</p>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
          {/* Workout Timer & Rest Timer Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-slate-400 block">کاتی ڕاهێنان</span>
                <span className="text-2xl font-bold text-white font-mono-num tabular-nums">
                  {formatTime(elapsedSec)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#A3E635] text-slate-950 flex items-center justify-center cursor-pointer"
                  aria-label={timerRunning ? 'وەستاندن' : 'دەستپێکردن'}
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSec(0);
                  }}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                  aria-label="سفرکردنەوە"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-[#22D3EE]" />
                  <span>کاتژمێری پشوو</span>
                </span>
                <span className="text-2xl font-bold text-[#22D3EE] font-mono-num tabular-nums">
                  {restRemaining > 0 ? formatTime(restRemaining) : 'ئامادەیە'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setRestInitial(60);
                    setRestRemaining(60);
                  }}
                  className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer font-mono-num"
                >
                  ٦٠چ
                </button>
                <button
                  type="button"
                  onClick={() => setRestRemaining((r) => r + 15)}
                  className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer font-mono-num"
                >
                  +١٥چ
                </button>
                {restRemaining > 0 && (
                  <button
                    type="button"
                    onClick={() => setRestRemaining(0)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
                  >
                    پەڕاندن
                  </button>
                )}
              </div>
            </div>
          </div>

          {restRemaining > 0 && (
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#22D3EE] transition-all duration-500"
                style={{ width: `${Math.min(100, (restRemaining / Math.max(1, restInitial)) * 100)}%` }}
              />
            </div>
          )}

          {/* Program Picker */}
          <div className="flex flex-wrap items-center gap-2">
            {WORKOUT_PROGRAMS.map((prog) => (
              <button
                key={prog.id}
                type="button"
                onClick={() => selectProgram(prog)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedProgramId === prog.id
                    ? 'bg-[#FB923C] text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {prog.titleKu.split('—')[0].trim()}
              </button>
            ))}
            {latestAiPlan?.workoutRoutine?.length ? (
              <button
                type="button"
                onClick={loadAiWorkout}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  selectedProgramId === 'ai_plan'
                    ? 'bg-[#22D3EE] text-slate-950'
                    : 'bg-cyan-500/15 text-[#22D3EE] border border-cyan-500/30'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>بەرنامەی یارمەتیدەری تۆ</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-[#A3E635]/40 bg-[#A3E635]/10 px-4 py-3 text-sm font-semibold text-[#A3E635]">
          {savedBanner}
        </div>
      )}

      {/* Exercises List */}
      <div className="space-y-4">
        {exercises.map((ex, index) => (
          <div
            key={ex.id}
            className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs text-slate-400">
                  ٠{index + 1}. {ex.muscleGroupKu} · ئامانج: {ex.targetReps} دووبارە · پشوو: {ex.restSeconds} چرکە
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">{ex.nameKu}</h3>
                {ex.formTipKu && <p className="text-xs text-slate-400 mt-1">{ex.formTipKu}</p>}
              </div>
              <button
                type="button"
                onClick={() => addSetToExercise(ex.id)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs text-slate-200 hover:text-white flex items-center gap-1 self-start cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>سێتێکی تر</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-800">
                    <th className="pb-2 font-medium">سێت</th>
                    <th className="pb-2 font-medium">کێش (کگم)</th>
                    <th className="pb-2 font-medium">دووبارە</th>
                    <th className="pb-2 font-medium text-left">تەواوبوون</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {ex.sets.map((set, sIdx) => (
                    <tr key={set.id} className={set.completed ? 'bg-[#A3E635]/5' : ''}>
                      <td className="py-2.5 font-mono-num tabular-nums text-slate-300 font-semibold">
                        #{sIdx + 1}
                      </td>
                      <td className="py-2.5">
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={set.weightKg}
                          onChange={(e) =>
                            updateSetValue(ex.id, set.id, 'weightKg', Number(e.target.value))
                          }
                          className="w-20 min-h-[38px] px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-center font-mono-num tabular-nums"
                        />
                      </td>
                      <td className="py-2.5">
                        <input
                          type="number"
                          min={0}
                          max={200}
                          value={set.reps}
                          onChange={(e) =>
                            updateSetValue(ex.id, set.id, 'reps', Number(e.target.value))
                          }
                          className="w-20 min-h-[38px] px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-center font-mono-num tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 text-left">
                        <button
                          type="button"
                          onClick={() => toggleSetComplete(ex.id, set.id, ex.restSeconds)}
                          className={`min-h-[38px] min-w-[44px] px-3 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                            set.completed
                              ? 'bg-[#A3E635] text-slate-950 font-bold'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Finish & PR Celebration Bar */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <div>
            <span className="text-xs text-slate-400 block">سێتی تەواوبوو</span>
            <span className="text-lg font-bold text-white font-mono-num tabular-nums">{completedSetsCount}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">کۆی کێشی بەرزکراو</span>
            <span className="text-lg font-bold text-[#FB923C] font-mono-num tabular-nums">
              {totalVolumeKg.toLocaleString()} کگم
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsPR((p) => !p)}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              isPR
                ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                : 'border-slate-700 bg-slate-800 text-slate-300'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>ڕیکۆردی کەسی نوێ (PR)</span>
          </button>
        </div>

        <button
          type="button"
          disabled={saving || completedSetsCount === 0}
          onClick={handleFinishWorkout}
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#A3E635] text-slate-950 font-extrabold text-sm hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {saving ? 'تۆمار دەکرێت...' : 'تەواوکردن و پاشەکەوتکردن'}
        </button>
      </div>

      {/* Recent Workouts */}
      {recentWorkouts.length > 0 && (
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 space-y-3">
          <h3 className="text-base font-bold text-white">دوایین ڕاهێنانە تەواوبووەکان</h3>
          <div className="divide-y divide-slate-800/70">
            {recentWorkouts.slice(0, 5).map((w) => (
              <div key={w.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-semibold text-white flex items-center gap-2">
                    <span>{w.titleKu}</span>
                    {w.isPR && <Trophy className="w-4 h-4 text-amber-400" />}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 font-mono-num tabular-nums">
                    {w.dateKey} · {w.completedSets} سێت · {Math.round(w.durationSec / 60)} خوولەک
                  </div>
                </div>
                <div className="font-mono-num tabular-nums font-bold text-[#FB923C]">
                  {w.totalVolumeKg.toLocaleString()} کگم
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};
