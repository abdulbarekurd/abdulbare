import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AiPlan,
  ChatMessage,
  DailyLog,
  MascotColor,
  MascotStyle,
  MealEntry,
  UserProfile,
  WorkoutLog,
} from './types/fitness';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('پەیوەندی بە بنکەی زانیارییەکانەوە نییە.');
    }
  }
}

testConnection();

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function makeSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'id';
  const rand = Math.random().toString(36).slice(2, 10);
  return `${cleanPrefix}_${Date.now()}_${rand}`.slice(0, 120);
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export function buildDefaultUserProfile(user: User): UserProfile {
  const today = getTodayDateKey();
  return {
    uid: user.uid,
    displayName: (user.displayName || 'وەرزشکار').slice(0, 100),
    email: (user.email || 'user@example.com').slice(0, 160),
    ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
    goal: 'keto',
    weightKg: 78,
    heightCm: 176,
    age: 26,
    gender: 'male',
    activityLevel: 'moderate',
    ketoMode: true,
    calorieTarget: 2100,
    proteinTarget: 155,
    carbsTarget: 25,
    fatsTarget: 150,
    waterTargetCups: 10,
    foodPreferences: 'کەباب، مریشکی برژاو، هێلکە، ئەڤۆکادۆ، ماست و خەیار',
    mascotStyle: 'panda',
    mascotColor: 'lime',
    streakDays: 1,
    lastActiveDate: today,
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      const today = getTodayDateKey();
      if (data.lastActiveDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        const nextStreak = data.lastActiveDate === yKey ? Math.min(data.streakDays + 1, 5000) : 1;
        await updateDoc(userRef, {
          streakDays: nextStreak,
          lastActiveDate: today,
          updatedAt: serverTimestamp(),
        });
        return { ...data, streakDays: nextStreak, lastActiveDate: today };
      }
      return data;
    }

    const defaults = buildDefaultUserProfile(user);
    await setDoc(userRef, {
      ...defaults,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return defaults;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfileFields(
  uid: string,
  fields: Partial<Omit<UserProfile, 'uid' | 'email' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (fields.displayName !== undefined) sanitized.displayName = fields.displayName.slice(0, 100);
    if (fields.photoURL !== undefined) sanitized.photoURL = fields.photoURL.slice(0, 500);
    if (fields.goal !== undefined) sanitized.goal = fields.goal;
    if (fields.weightKg !== undefined) sanitized.weightKg = Math.min(350, Math.max(25, Number(fields.weightKg)));
    if (fields.heightCm !== undefined) sanitized.heightCm = Math.min(250, Math.max(100, Number(fields.heightCm)));
    if (fields.age !== undefined) sanitized.age = Math.min(110, Math.max(13, Number(fields.age)));
    if (fields.gender !== undefined) sanitized.gender = fields.gender;
    if (fields.activityLevel !== undefined) sanitized.activityLevel = fields.activityLevel;
    if (fields.ketoMode !== undefined) sanitized.ketoMode = Boolean(fields.ketoMode);
    if (fields.calorieTarget !== undefined) sanitized.calorieTarget = Math.min(8000, Math.max(800, Math.round(fields.calorieTarget)));
    if (fields.proteinTarget !== undefined) sanitized.proteinTarget = Math.min(500, Math.max(20, Math.round(fields.proteinTarget)));
    if (fields.carbsTarget !== undefined) sanitized.carbsTarget = Math.min(1000, Math.max(0, Math.round(fields.carbsTarget)));
    if (fields.fatsTarget !== undefined) sanitized.fatsTarget = Math.min(500, Math.max(10, Math.round(fields.fatsTarget)));
    if (fields.waterTargetCups !== undefined) sanitized.waterTargetCups = Math.min(30, Math.max(1, Math.round(fields.waterTargetCups)));
    if (fields.foodPreferences !== undefined) sanitized.foodPreferences = fields.foodPreferences.slice(0, 300);

    await updateDoc(doc(db, 'users', uid), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMascotSettings(
  uid: string,
  mascotStyle: MascotStyle,
  mascotColor: MascotColor
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      mascotStyle,
      mascotColor,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getOrCreateDailyLog(
  uid: string,
  dateKey: string,
  defaultWeightKg: number
): Promise<DailyLog> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', dateKey);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as DailyLog;
    }
    const fresh: DailyLog = {
      ownerId: uid,
      dateKey,
      waterCups: 0,
      weightKg: Math.min(350, Math.max(25, defaultWeightKg)),
      sleepHours: 7.5,
      workoutCompleted: false,
      ketoCompliant: true,
    };
    await setDoc(ref, { ...fresh, updatedAt: serverTimestamp() });
    return fresh;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDailyLogUpdate(
  uid: string,
  dateKey: string,
  partial: Partial<Pick<DailyLog, 'waterCups' | 'weightKg' | 'waistCm' | 'sleepHours' | 'workoutCompleted' | 'ketoCompliant' | 'notes'>>
): Promise<void> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (partial.waterCups !== undefined) payload.waterCups = Math.min(40, Math.max(0, Math.round(partial.waterCups)));
    if (partial.weightKg !== undefined) payload.weightKg = Math.min(350, Math.max(25, Number(partial.weightKg)));
    if (partial.waistCm !== undefined) payload.waistCm = Math.min(250, Math.max(30, Number(partial.waistCm)));
    if (partial.sleepHours !== undefined) payload.sleepHours = Math.min(24, Math.max(0, Number(partial.sleepHours)));
    if (partial.workoutCompleted !== undefined) payload.workoutCompleted = Boolean(partial.workoutCompleted);
    if (partial.ketoCompliant !== undefined) payload.ketoCompliant = Boolean(partial.ketoCompliant);
    if (partial.notes !== undefined) payload.notes = partial.notes.slice(0, 500);

    await updateDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listRecentDailyLogs(uid: string, maxItems = 14): Promise<DailyLog[]> {
  const path = `users/${uid}/dailyLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'dailyLogs'),
      where('ownerId', '==', uid),
      orderBy('dateKey', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as DailyLog).reverse();
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMealsForDate(uid: string, dateKey: string): Promise<MealEntry[]> {
  const path = `users/${uid}/mealEntries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mealEntries'),
      where('ownerId', '==', uid),
      where('dateKey', '==', dateKey),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as MealEntry) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listRecentMeals(uid: string, maxItems = 120): Promise<MealEntry[]> {
  const path = `users/${uid}/mealEntries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mealEntries'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as MealEntry) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addMealEntry(
  uid: string,
  entry: Omit<MealEntry, 'id' | 'ownerId' | 'createdAt'>
): Promise<MealEntry> {
  const id = makeSafeId('meal');
  const path = `users/${uid}/mealEntries/${id}`;
  const clean: Omit<MealEntry, 'id'> = {
    ownerId: uid,
    dateKey: entry.dateKey,
    mealType: entry.mealType,
    nameKu: entry.nameKu.trim().slice(0, 120) || 'خواردن',
    servingLabel: entry.servingLabel.trim().slice(0, 80) || '١ ژەم',
    calories: Math.min(5000, Math.max(0, Math.round(entry.calories))),
    protein: Math.min(500, Math.max(0, Math.round(entry.protein))),
    carbs: Math.min(500, Math.max(0, Math.round(entry.carbs))),
    fiber: Math.min(200, Math.max(0, Math.round(entry.fiber))),
    fats: Math.min(500, Math.max(0, Math.round(entry.fats))),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'mealEntries', id), clean);
    return { ...clean, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMealEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/mealEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mealEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addWorkoutLog(
  uid: string,
  log: Omit<WorkoutLog, 'id' | 'ownerId' | 'createdAt'>
): Promise<WorkoutLog> {
  const id = makeSafeId('wrk');
  const path = `users/${uid}/workoutLogs/${id}`;
  const clean: Omit<WorkoutLog, 'id'> = {
    ownerId: uid,
    dateKey: log.dateKey,
    titleKu: log.titleKu.trim().slice(0, 120) || 'ڕاهێنانی هۆڵ',
    durationSec: Math.min(28800, Math.max(0, Math.round(log.durationSec))),
    totalVolumeKg: Math.min(200000, Math.max(0, Math.round(log.totalVolumeKg))),
    completedSets: Math.min(200, Math.max(0, Math.round(log.completedSets))),
    exercisesCount: Math.min(40, Math.max(1, Math.round(log.exercisesCount))),
    isPR: Boolean(log.isPR),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'workoutLogs', id), clean);
    return { ...clean, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listRecentWorkouts(uid: string, maxItems = 25): Promise<WorkoutLog[]> {
  const path = `users/${uid}/workoutLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'workoutLogs'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as WorkoutLog) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAiPlan(
  uid: string,
  plan: Omit<AiPlan, 'id' | 'ownerId' | 'createdAt'>
): Promise<AiPlan> {
  const id = makeSafeId('plan');
  const path = `users/${uid}/aiPlans/${id}`;
  const clean: Omit<AiPlan, 'id'> = {
    ownerId: uid,
    goal: plan.goal,
    summaryKu: plan.summaryKu.slice(0, 1500),
    calorieTarget: Math.min(8000, Math.max(800, Math.round(plan.calorieTarget))),
    proteinTarget: Math.min(500, Math.max(20, Math.round(plan.proteinTarget))),
    carbsTarget: Math.min(1000, Math.max(0, Math.round(plan.carbsTarget))),
    fatsTarget: Math.min(500, Math.max(10, Math.round(plan.fatsTarget))),
    ketoNetCarbLimit: Math.min(200, Math.max(5, Math.round(plan.ketoNetCarbLimit))),
    hydrationTargetCups: Math.min(30, Math.max(1, Math.round(plan.hydrationTargetCups))),
    sleepHoursTarget: Math.min(14, Math.max(4, Number(plan.sleepHoursTarget))),
    mealsSchedule: plan.mealsSchedule.slice(0, 8),
    workoutRoutine: plan.workoutRoutine.slice(0, 15),
    tipsKu: plan.tipsKu.slice(0, 10),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'aiPlans', id), clean);
    return { ...clean, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getLatestAiPlan(uid: string): Promise<AiPlan | null> {
  const path = `users/${uid}/aiPlans`;
  try {
    const q = query(
      collection(db, 'users', uid, 'aiPlans'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as AiPlan) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listChatMessages(uid: string, maxItems = 40): Promise<ChatMessage[]> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatMessages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ChatMessage) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveChatMessage(
  uid: string,
  role: 'user' | 'assistant',
  content: string
): Promise<ChatMessage> {
  const id = makeSafeId('msg');
  const path = `users/${uid}/chatMessages/${id}`;
  const clean: Omit<ChatMessage, 'id'> = {
    ownerId: uid,
    role,
    content: content.trim().slice(0, 4000) || '...',
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'chatMessages', id), clean);
    return { ...clean, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
