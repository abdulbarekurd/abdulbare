export type GoalType = 'bulking' | 'cutting' | 'keto' | 'weight_loss' | 'maintenance';
export type GenderType = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MascotStyle = 'panda' | 'blob' | 'tiger';
export type MascotColor = 'lime' | 'cyan' | 'orange';

export type MascotMood =
  | 'idle'
  | 'walking'
  | 'poke_spin'
  | 'angry'
  | 'trip_dumbbell'
  | 'dramatic_squat'
  | 'sweat_buckets'
  | 'burger_panic'
  | 'laugh_500'
  | 'pr_celebration';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  goal: GoalType;
  weightKg: number;
  heightCm: number;
  age: number;
  gender: GenderType;
  activityLevel: ActivityLevel;
  ketoMode: boolean;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatsTarget: number;
  waterTargetCups: number;
  foodPreferences?: string;
  mascotStyle: MascotStyle;
  mascotColor: MascotColor;
  streakDays: number;
  lastActiveDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DailyLog {
  ownerId: string;
  dateKey: string;
  waterCups: number;
  weightKg: number;
  waistCm?: number;
  sleepHours: number;
  workoutCompleted: boolean;
  ketoCompliant: boolean;
  notes?: string;
  updatedAt?: unknown;
}

export interface MealEntry {
  id?: string;
  ownerId: string;
  dateKey: string;
  mealType: MealType;
  nameKu: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
  createdAt?: unknown;
}

export interface WorkoutLog {
  id?: string;
  ownerId: string;
  dateKey: string;
  titleKu: string;
  durationSec: number;
  totalVolumeKg: number;
  completedSets: number;
  exercisesCount: number;
  isPR: boolean;
  createdAt?: unknown;
}

export interface AiMealItem {
  mealType: string;
  timeKu: string;
  titleKu: string;
  itemsKu: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
  prepTipKu: string;
}

export interface AiWorkoutExercise {
  exerciseKu: string;
  muscleGroupKu: string;
  sets: number;
  reps: string;
  restSeconds: number;
  formTipKu: string;
}

export interface AiPlan {
  id?: string;
  ownerId: string;
  goal: GoalType;
  summaryKu: string;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatsTarget: number;
  ketoNetCarbLimit: number;
  hydrationTargetCups: number;
  sleepHoursTarget: number;
  mealsSchedule: AiMealItem[];
  workoutRoutine: AiWorkoutExercise[];
  tipsKu: string[];
  createdAt?: unknown;
}

export interface ChatMessage {
  id?: string;
  ownerId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: unknown;
}

export interface FoodItemTemplate {
  id: string;
  nameKu: string;
  categoryKu: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
  ketoFriendly: boolean;
  imageUrl?: string;
}

export interface WorkoutSetState {
  id: string;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExerciseSession {
  id: string;
  nameKu: string;
  muscleGroupKu: string;
  targetReps: string;
  restSeconds: number;
  formTipKu?: string;
  sets: WorkoutSetState[];
}

export type AppTab = 'dashboard' | 'food' | 'workout' | 'ai' | 'analytics';
