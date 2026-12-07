import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import confetti from 'canvas-confetti';
import {
  LayoutDashboard,
  Utensils,
  Dumbbell,
  Bot,
  BarChart3,
  LogOut,
  Flame,
  Loader2,
} from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  ensureUserProfile,
  getTodayDateKey,
  getOrCreateDailyLog,
  saveDailyLogUpdate,
  listMealsForDate,
  listRecentDailyLogs,
  listRecentMeals,
  listRecentWorkouts,
  getLatestAiPlan,
  listChatMessages,
  updateUserProfileFields,
  updateMascotSettings,
  addMealEntry,
  deleteMealEntry,
  addWorkoutLog,
  saveAiPlan,
  saveChatMessage,
} from './firebase';
import {
  AiMealItem,
  AiPlan,
  AppTab,
  ChatMessage,
  DailyLog,
  MascotColor,
  MascotMood,
  MascotStyle,
  MealEntry,
  MealType,
  UserProfile,
  WorkoutLog,
} from './types/fitness';
import { SignInLanding } from './components/SignInLanding';
import { DashboardView } from './components/DashboardView';
import { FoodLoggerView } from './components/FoodLoggerView';
import { WorkoutTrackerView } from './components/WorkoutTrackerView';
import { AiCoachView } from './components/AiCoachView';
import { AnalyticsView } from './components/AnalyticsView';
import { MascotCompanion } from './components/MascotCompanion';

const NAV_ITEMS: { id: AppTab; labelKu: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', labelKu: 'داشبۆرد', icon: LayoutDashboard },
  { id: 'food', labelKu: 'خواردن و کیتۆ', icon: Utensils },
  { id: 'workout', labelKu: 'ڕاهێنانی هۆڵ', icon: Dumbbell },
  { id: 'ai', labelKu: 'یارمەتیدەری تۆ', icon: Bot },
  { id: 'analytics', labelKu: 'پێشکەوتن', icon: BarChart3 },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [todayMeals, setTodayMeals] = useState<MealEntry[]>([]);
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([]);
  const [recentMeals, setRecentMeals] = useState<MealEntry[]>([]);
  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutLog[]>([]);
  const [latestAiPlan, setLatestAiPlan] = useState<AiPlan | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [mascotBubble, setMascotBubble] = useState<string | null>(null);

  const dateKey = getTodayDateKey();

  const triggerMascot = useCallback((mood: MascotMood, text?: string) => {
    setMascotMood(mood);
    setMascotBubble(text ?? null);
    if (mood !== 'idle') {
      window.setTimeout(() => {
        setMascotMood('idle');
      }, 4500);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setProfile(null);
      setDailyLog(null);
      return;
    }

    let cancelled = false;
    const loadAll = async () => {
      setLoadingData(true);
      try {
        const userProf = await ensureUserProfile(firebaseUser);
        if (cancelled) return;
        setProfile(userProf);

        const [log, meals, logsHistory, mealsHistory, workouts, aiPlan, chats] =
          await Promise.all([
            getOrCreateDailyLog(firebaseUser.uid, dateKey, userProf.weightKg),
            listMealsForDate(firebaseUser.uid, dateKey),
            listRecentDailyLogs(firebaseUser.uid, 14),
            listRecentMeals(firebaseUser.uid, 120),
            listRecentWorkouts(firebaseUser.uid, 20),
            getLatestAiPlan(firebaseUser.uid),
            listChatMessages(firebaseUser.uid, 40),
          ]);

        if (cancelled) return;
        setDailyLog(log);
        setTodayMeals(meals);
        setRecentLogs(logsHistory);
        setRecentMeals(mealsHistory);
        setRecentWorkouts(workouts);
        setLatestAiPlan(aiPlan);
        setChatMessages(chats);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, dateKey]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setAuthError('چوونەژوورەوە لە ڕێگەی گۆگڵ سەرکەوتوو نەبوو. تکایە دووبارە هەوڵبدەرەوە.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleToggleKetoMode = async () => {
    if (!firebaseUser || !profile) return;
    const nextKeto = !profile.ketoMode;
    const nextCarbs = nextKeto ? 25 : Math.max(150, profile.carbsTarget);
    setProfile({ ...profile, ketoMode: nextKeto, carbsTarget: nextCarbs });
    await updateUserProfileFields(firebaseUser.uid, {
      ketoMode: nextKeto,
      carbsTarget: nextCarbs,
    });
  };

  const handleUpdateWater = async (cups: number) => {
    if (!firebaseUser || !dailyLog || !profile) return;
    setDailyLog({ ...dailyLog, waterCups: cups });
    if (cups === profile.waterTargetCups) {
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      triggerMascot('pr_celebration', 'ئافەرین! ئاوی پێویستی ئەمڕۆت خواردەوە! 💧🎉');
    }
    await saveDailyLogUpdate(firebaseUser.uid, dateKey, { waterCups: cups });
  };

  const handleUpdateHabits = async (
    partial: Partial<Pick<DailyLog, 'sleepHours' | 'workoutCompleted' | 'ketoCompliant'>>
  ) => {
    if (!firebaseUser || !dailyLog) return;
    setDailyLog({ ...dailyLog, ...partial });
    await saveDailyLogUpdate(firebaseUser.uid, dateKey, partial);
  };

  const handleAddMeal = async (
    entry: Omit<MealEntry, 'id' | 'ownerId' | 'dateKey' | 'createdAt'>
  ) => {
    if (!firebaseUser || !profile) return;
    const created = await addMealEntry(firebaseUser.uid, {
      ...entry,
      dateKey,
    });
    const nextToday = [created, ...todayMeals];
    setTodayMeals(nextToday);
    setRecentMeals((prev) => [created, ...prev]);

    const totalNet = nextToday.reduce(
      (s, m) => s + Math.max(0, m.carbs - m.fiber),
      0
    );
    if (profile.ketoMode && totalNet > 28) {
      triggerMascot('burger_panic', 'ئاگاداربە! کاربۆهایدراتی سافت لە سنووری کیتۆ تێپەڕی! 🍔😱');
    } else {
      triggerMascot('laugh_500', `${entry.nameKu} تۆمارکرا! بەخێر بێت بۆ وزەی ئەمڕۆ 💪`);
    }
  };

  const handleDeleteMeal = async (id: string) => {
    if (!firebaseUser) return;
    setTodayMeals((prev) => prev.filter((m) => m.id !== id));
    setRecentMeals((prev) => prev.filter((m) => m.id !== id));
    await deleteMealEntry(firebaseUser.uid, id);
  };

  const handleCompleteWorkout = async (payload: {
    titleKu: string;
    durationSec: number;
    totalVolumeKg: number;
    completedSets: number;
    exercisesCount: number;
    isPR: boolean;
  }) => {
    if (!firebaseUser || !dailyLog) return;
    const saved = await addWorkoutLog(firebaseUser.uid, {
      dateKey,
      ...payload,
    });
    setRecentWorkouts((prev) => [saved, ...prev]);
    setDailyLog({ ...dailyLog, workoutCompleted: true });
    await saveDailyLogUpdate(firebaseUser.uid, dateKey, { workoutCompleted: true });
  };

  const handleSaveAiPlan = async (
    plan: Omit<AiPlan, 'id' | 'ownerId' | 'createdAt'>
  ) => {
    if (!firebaseUser) return;
    const saved = await saveAiPlan(firebaseUser.uid, plan);
    setLatestAiPlan(saved);
    triggerMascot('pr_celebration', 'پلانە نوێیەکەت لە «یارمەتیدەری تۆ» ئامادەیە! 🎯✨');
  };

  const handleApplyPlanTargets = async (plan: AiPlan) => {
    if (!firebaseUser || !profile) return;
    const updated: UserProfile = {
      ...profile,
      goal: plan.goal,
      calorieTarget: plan.calorieTarget,
      proteinTarget: plan.proteinTarget,
      carbsTarget: plan.carbsTarget,
      fatsTarget: plan.fatsTarget,
      waterTargetCups: plan.hydrationTargetCups,
    };
    setProfile(updated);
    await updateUserProfileFields(firebaseUser.uid, {
      goal: plan.goal,
      calorieTarget: plan.calorieTarget,
      proteinTarget: plan.proteinTarget,
      carbsTarget: plan.carbsTarget,
      fatsTarget: plan.fatsTarget,
      waterTargetCups: plan.hydrationTargetCups,
    });
  };

  const handleAddMealFromPlan = async (meal: AiMealItem) => {
    await handleAddMeal({
      mealType: (['breakfast', 'lunch', 'dinner', 'snack'].includes(meal.mealType)
        ? meal.mealType
        : 'lunch') as MealType,
      nameKu: meal.titleKu,
      servingLabel: meal.itemsKu.slice(0, 75),
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fiber: meal.fiber,
      fats: meal.fats,
    });
  };

  const handleSendChatMessage = async (userText: string, aiReply: string) => {
    if (!firebaseUser) return;
    const userMsg = await saveChatMessage(firebaseUser.uid, 'user', userText);
    const aiMsg = await saveChatMessage(firebaseUser.uid, 'assistant', aiReply);
    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const handleSaveMeasurements = async (weightKg: number, waistCm?: number) => {
    if (!firebaseUser || !profile || !dailyLog) return;
    setProfile({ ...profile, weightKg });
    const nextLog: DailyLog = {
      ...dailyLog,
      weightKg,
      ...(waistCm !== undefined ? { waistCm } : {}),
    };
    setDailyLog(nextLog);
    setRecentLogs((prev) => {
      const exists = prev.some((l) => l.dateKey === dateKey);
      return exists
        ? prev.map((l) => (l.dateKey === dateKey ? nextLog : l))
        : [...prev, nextLog];
    });
    await Promise.all([
      updateUserProfileFields(firebaseUser.uid, { weightKg }),
      saveDailyLogUpdate(firebaseUser.uid, dateKey, {
        weightKg,
        ...(waistCm !== undefined ? { waistCm } : {}),
      }),
    ]);
  };

  const handleUpdateMascotCustomization = async (
    mascotStyle: MascotStyle,
    mascotColor: MascotColor
  ) => {
    if (!firebaseUser || !profile) return;
    setProfile({ ...profile, mascotStyle, mascotColor });
    await updateMascotSettings(firebaseUser.uid, mascotStyle, mascotColor);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#080B10] flex items-center justify-center text-slate-200 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#A3E635]" />
        <span className="text-sm font-medium">ئامادەکردنی ئەپڵیکەیشن...</span>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <SignInLanding
        onGoogleSignIn={handleGoogleSignIn}
        signingIn={signingIn}
        errorMsg={authError}
      />
    );
  }

  if (loadingData || !profile || !dailyLog) {
    return (
      <div className="min-h-screen bg-[#080B10] flex flex-col items-center justify-center text-slate-200 gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-[#A3E635]" />
        <p className="text-sm font-semibold">هێنانی زانیارییەکانت لە هەورەوە...</p>
      </div>
    );
  }

  const todayStats = todayMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      netCarbs: acc.netCarbs + Math.max(0, m.carbs - m.fiber),
    }),
    { calories: 0, protein: 0, netCarbs: 0 }
  );

  const activeNavTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.labelKu ?? 'داشبۆرد';

  return (
    <div className="min-h-screen bg-[#080B10] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop RTL Right Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-l border-slate-800/80 bg-[#0B0F17] sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight text-white">ZindooFit</span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#A3E635] text-slate-950 font-bold'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.labelKu}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3 px-2">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold text-[#A3E635]">
                {profile.displayName.slice(0, 1)}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{profile.displayName}</div>
              <div className="text-[11px] text-slate-400 truncate">{profile.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOutUser()}
            className="w-full min-h-[40px] px-3 rounded-xl border border-slate-800 text-xs font-semibold text-slate-300 hover:text-rose-300 hover:border-rose-500/40 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>چوونەدەرەوە</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 border-b border-slate-800/80 bg-[#080B10]/90 backdrop-blur-md flex items-center justify-between">
        <span className="text-base font-extrabold text-white">ZindooFit</span>
        <span className="text-xs font-semibold text-slate-300 truncate max-w-[140px]">
          {activeNavTitle}
        </span>
        <button
          type="button"
          onClick={() => signOutUser()}
          aria-label="چوونەدەرەوە"
          className="min-h-[38px] min-w-[38px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-12">
        {/* Desktop Top Header */}
        <div className="hidden lg:flex items-center justify-between gap-8 px-8 py-4 border-b border-slate-800/70 bg-[#080B10]/80 backdrop-blur-md sticky top-0 z-20">
          <h2 className="text-base font-bold text-white">{activeNavTitle}</h2>

          <div className="flex items-center gap-4 text-xs text-slate-400 font-mono-num tabular-nums">
            <span>{dateKey}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FB923C] font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              <span>{profile.streakDays} ڕۆژ</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#22D3EE] text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            پلانی زیرەک
          </button>
        </div>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              dailyLog={dailyLog}
              todayMeals={todayMeals}
              onToggleKetoMode={handleToggleKetoMode}
              onUpdateWater={handleUpdateWater}
              onUpdateHabits={handleUpdateHabits}
              onQuickAddMeal={handleAddMeal}
              onNavigate={setActiveTab}
              onTriggerMascot={triggerMascot}
            />
          )}

          {activeTab === 'food' && (
            <FoodLoggerView
              todayMeals={todayMeals}
              ketoMode={profile.ketoMode}
              onAddMeal={handleAddMeal}
              onDeleteMeal={handleDeleteMeal}
            />
          )}

          {activeTab === 'workout' && (
            <WorkoutTrackerView
              latestAiPlan={latestAiPlan}
              recentWorkouts={recentWorkouts}
              onCompleteWorkout={handleCompleteWorkout}
              onTriggerMascot={triggerMascot}
            />
          )}

          {activeTab === 'ai' && (
            <AiCoachView
              profile={profile}
              todayStats={{
                calories: todayStats.calories,
                protein: todayStats.protein,
                netCarbs: todayStats.netCarbs,
                waterCups: dailyLog.waterCups,
              }}
              latestPlan={latestAiPlan}
              chatMessages={chatMessages}
              onSaveAiPlan={handleSaveAiPlan}
              onApplyPlanTargets={handleApplyPlanTargets}
              onAddMealFromPlan={handleAddMealFromPlan}
              onSendChatMessage={handleSendChatMessage}
              onGoToWorkout={() => setActiveTab('workout')}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              profile={profile}
              todayLog={dailyLog}
              recentLogs={recentLogs}
              recentMeals={recentMeals}
              recentWorkouts={recentWorkouts}
              onSaveMeasurements={handleSaveMeasurements}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (58px) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[58px] bg-[#0B0F17]/95 backdrop-blur-md border-t border-slate-800/90 grid grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-[#A3E635]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold truncate max-w-[68px]">
                {item.labelKu.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Always-On Interactive Hilarious Mascot Companion */}
      <MascotCompanion
        mood={mascotMood}
        customBubbleText={mascotBubble}
        mascotStyle={profile.mascotStyle}
        mascotColor={profile.mascotColor}
        onTriggerMood={triggerMascot}
        onUpdateCustomization={handleUpdateMascotCustomization}
      />
    </div>
  );
}
