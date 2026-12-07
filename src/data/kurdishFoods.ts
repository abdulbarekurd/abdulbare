import { FoodItemTemplate, GoalType, MascotMood, WorkoutExerciseSession } from '../types/fitness';

export const GOAL_OPTIONS: { value: GoalType; labelKu: string; descKu: string }[] = [
  { value: 'keto', labelKu: 'ڕێجیمی کیتۆ', descKu: 'چەوری سووتاندن و کیتۆسیس بە کاربی کەم' },
  { value: 'cutting', labelKu: 'بڕینی چەوری', descKu: 'پاراستنی ماسولکە و کەمکردنەوەی چەوری' },
  { value: 'bulking', labelKu: 'زیادکردنی ماسولکە', descKu: 'هێز و قەبارەی زیاتری ماسولکە' },
  { value: 'weight_loss', labelKu: 'دابەزاندنی کێش', descKu: 'کەمکردنەوەی کالۆری بە شێوەیەکی تەندروست' },
  { value: 'maintenance', labelKu: 'پاراستنی کێش', descKu: 'هاوسەنگی و وزەی ڕۆژانەی بەرز' },
];

export const ACTIVITY_OPTIONS = [
  { value: 'sedentary', labelKu: 'کەمجوڵە (ئۆفیس و دانیشتن)' },
  { value: 'light', labelKu: 'چالاکی کەم (١-٢ ڕۆژ ڕاهێنان)' },
  { value: 'moderate', labelKu: 'مامناوەند (٣-٤ ڕۆژ ڕاهێنان)' },
  { value: 'active', labelKu: 'چالاکی زۆر (٥-٦ ڕۆژ ڕاهێنان)' },
  { value: 'athlete', labelKu: 'وەرزشکاری پیشەگەر (ڕۆژانە)' },
] as const;

export const MEAL_TYPE_LABELS: Record<'breakfast' | 'lunch' | 'dinner' | 'snack', string> = {
  breakfast: 'نانی بەیانی',
  lunch: 'نانی نیوەڕۆ',
  dinner: 'نانی ئێوارە',
  snack: 'سووکەژەم',
};

export const KURDISH_FOOD_DB: FoodItemTemplate[] = [
  {
    id: 'kebab_lamb',
    nameKu: 'کەبابی مەڕی کوردی (٢ شیش بێ نان)',
    categoryKu: 'گۆشت و برژاو',
    servingLabel: '٢ شیش (٢٠٠ گرام)',
    calories: 520,
    protein: 36,
    carbs: 2,
    fiber: 0,
    fats: 40,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_kurdish_kebab_1796630937062.jpg',
  },
  {
    id: 'chicken_tikka',
    nameKu: 'تیکەی سنگی مریشک (٢ شیش)',
    categoryKu: 'گۆشت و برژاو',
    servingLabel: '٢ شیش (٢٢٠ گرام)',
    calories: 340,
    protein: 48,
    carbs: 3,
    fiber: 0,
    fats: 14,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/meal_keto_plate_1796592895464.jpg',
  },
  {
    id: 'eggs_olive_oil',
    nameKu: 'هێلکەی کوڵاو یان سوورەوەکراو بە ڕۆنی زەیتوون',
    categoryKu: 'نانی بەیانی',
    servingLabel: '٣ هێلکە + ١ کەوچک ڕۆن',
    calories: 330,
    protein: 21,
    carbs: 2,
    fiber: 0,
    fats: 26,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_keto_breakfast_1796630937813.jpg',
  },
  {
    id: 'kurdish_cheese_walnut',
    nameKu: 'پەنیری کوردی و گوێز و خەیار',
    categoryKu: 'نانی بەیانی',
    servingLabel: '٨٠گ پەنیر + ٥ گوێز',
    calories: 360,
    protein: 18,
    carbs: 5,
    fiber: 2,
    fats: 29,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_keto_breakfast_1796630937813.jpg',
  },
  {
    id: 'mast_u_xayar',
    nameKu: 'ماست و خەیار بە نەعنای وشک',
    categoryKu: 'شیرەمەنی و زەڵاتە',
    servingLabel: '١ قاپ (٢٠٠ گرام)',
    calories: 145,
    protein: 9,
    carbs: 9,
    fiber: 1,
    fats: 8,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_kurdish_salad_1796630938541.jpg',
  },
  {
    id: 'avocado_tuna',
    nameKu: 'زەڵاتەی ئەڤۆکادۆ و ماسی تونە',
    categoryKu: 'زەڵاتە و کیتۆ',
    servingLabel: '١ قاپ گەورە',
    calories: 410,
    protein: 32,
    carbs: 11,
    fiber: 7,
    fats: 26,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_keto_breakfast_1796630937813.jpg',
  },
  {
    id: 'grilled_fish_shaboot',
    nameKu: 'ماسی شەبووت یان سالمۆنی برژاو بە لیمۆ',
    categoryKu: 'گۆشت و برژاو',
    servingLabel: '٢٥٠ گرام',
    calories: 420,
    protein: 44,
    carbs: 2,
    fiber: 0,
    fats: 26,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_grilled_salmon_1796630938207.jpg',
  },
  {
    id: 'qawarma_egg',
    nameKu: 'قاوەرمەی گۆشت و هێلکە',
    categoryKu: 'نانی بەیانی',
    servingLabel: '١ قاپ مامناوەند',
    calories: 480,
    protein: 30,
    carbs: 2,
    fiber: 0,
    fats: 38,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_kurdish_kebab_1796630937062.jpg',
  },
  {
    id: 'fattoush_no_bread',
    nameKu: 'زەڵاتەی فەتوش بێ نان بە ڕۆنی زەیتوون',
    categoryKu: 'زەڵاتە و کیتۆ',
    servingLabel: '١ قاپ گەورە',
    calories: 190,
    protein: 4,
    carbs: 10,
    fiber: 5,
    fats: 15,
    ketoFriendly: true,
    imageUrl: '/src/assets/images/food_kurdish_salad_1796630938541.jpg',
  },
  {
    id: 'tahini_greens',
    nameKu: 'تەحینە و سەوزەواتی تازە',
    categoryKu: 'سووکەژەم',
    servingLabel: '٢ کەوچک تەحینە',
    calories: 185,
    protein: 6,
    carbs: 6,
    fiber: 3,
    fats: 16,
    ketoFriendly: true,
  },
  {
    id: 'bulletproof_coffee',
    nameKu: 'قاوەی کیتۆ (قاوەی ڕەش + کەرە یان ڕۆنی گوێزی هیندی)',
    categoryKu: 'خواردنەوە',
    servingLabel: '١ کووپ',
    calories: 210,
    protein: 0,
    carbs: 0,
    fiber: 0,
    fats: 23,
    ketoFriendly: true,
  },
  {
    id: 'almonds_walnuts',
    nameKu: 'بادەم و گوێزی برژاونەکراو',
    categoryKu: 'سووکەژەم',
    servingLabel: '٣٠ گرام (یەک مست)',
    calories: 185,
    protein: 6,
    carbs: 5,
    fiber: 3,
    fats: 16,
    ketoFriendly: true,
  },
  {
    id: 'dolma_kurdish',
    nameKu: 'دۆڵمەی کوردی (گەڵامێو و باینجان)',
    categoryKu: 'خواردنی کوردی',
    servingLabel: '٦ دانە مامناوەند',
    calories: 430,
    protein: 18,
    carbs: 42,
    fiber: 5,
    fats: 21,
    ketoFriendly: false,
  },
  {
    id: 'qozi_rice',
    nameKu: 'قۆزی بەرخ لەگەڵ برنجی کوردی',
    categoryKu: 'خواردنی کوردی',
    servingLabel: '١ قاپ (١٥٠گ برنج + ١٥٠گ گۆشت)',
    calories: 690,
    protein: 38,
    carbs: 52,
    fiber: 2,
    fats: 35,
    ketoFriendly: false,
  },
  {
    id: 'chicken_rice_gym',
    nameKu: 'سنگی مریشکی برژاو + برنجی سپی',
    categoryKu: 'خواردنی هۆڵ',
    servingLabel: '٢٠٠گ مریشک + ١٥٠گ برنج',
    calories: 510,
    protein: 52,
    carbs: 46,
    fiber: 1,
    fats: 10,
    ketoFriendly: false,
  },
  {
    id: 'whey_shake',
    nameKu: 'پڕۆتین شەیک (Whey Protein) بە ئاو',
    categoryKu: 'تەواوکەر',
    servingLabel: '١ سکووپ (٣٠ گرام)',
    calories: 120,
    protein: 24,
    carbs: 3,
    fiber: 0,
    fats: 1,
    ketoFriendly: true,
  },
  {
    id: 'oats_banana_gym',
    nameKu: 'شۆفان بە شیر و مۆز و دارچینی',
    categoryKu: 'نانی بەیانی',
    servingLabel: '١ قاپ (٦٠گ شۆفان + ١ مۆز)',
    calories: 390,
    protein: 14,
    carbs: 66,
    fiber: 8,
    fats: 7,
    ketoFriendly: false,
  },
  {
    id: 'okra_stew_meat',
    nameKu: 'شلەی بامیە بە گۆشتی مەڕ (بێ برنج)',
    categoryKu: 'خواردنی کوردی',
    servingLabel: '١ قاپ (٢٥٠ گرام)',
    calories: 320,
    protein: 24,
    carbs: 11,
    fiber: 4,
    fats: 20,
    ketoFriendly: true,
  },
];

export interface WorkoutTemplate {
  id: string;
  titleKu: string;
  focusKu: string;
  estimatedMin: number;
  exercises: Omit<WorkoutExerciseSession, 'sets'> & { defaultSets: number; defaultWeightKg: number } extends infer T
    ? (T & { defaultSets: number; defaultWeightKg: number })[]
    : never;
}

export interface RawWorkoutExerciseTemplate {
  id: string;
  nameKu: string;
  muscleGroupKu: string;
  targetReps: string;
  restSeconds: number;
  defaultSets: number;
  defaultWeightKg: number;
  formTipKu: string;
}

export interface RawWorkoutProgram {
  id: string;
  titleKu: string;
  focusKu: string;
  estimatedMin: number;
  imageUrl: string;
  exercises: RawWorkoutExerciseTemplate[];
}

export const WORKOUT_PROGRAMS: RawWorkoutProgram[] = [
  {
    id: 'push_day',
    titleKu: 'ڕۆژی پاڵنان — سنگ، شان و ترایسێپس',
    focusKu: 'ماسولکەی سەرەوە · هێز و قەبارە',
    estimatedMin: 55,
    imageUrl: '/src/assets/images/workout_push_chest_1796630939719.jpg',
    exercises: [
      {
        id: 'bench_press',
        nameKu: 'بێنج پرێس بە باربێڵ (Barbell Bench Press)',
        muscleGroupKu: 'سنگ',
        targetReps: '٨-١٠',
        restSeconds: 90,
        defaultSets: 4,
        defaultWeightKg: 60,
        formTipKu: 'شانەکانت بۆ دواوە ڕابگرە و بارەکە بە هێواشی دابەزێنە بۆ ناوەڕاستی سنگ.',
      },
      {
        id: 'incline_db',
        nameKu: 'پرێسی سنگ لەسەر کورسیی مەیل بە دەمبڵ',
        muscleGroupKu: 'سەرووی سنگ',
        targetReps: '١٠-١٢',
        restSeconds: 75,
        defaultSets: 3,
        defaultWeightKg: 22,
        formTipKu: 'ئەنیشکت بە گۆشەی ٤٥ پلە لە جەستەت نزیک بهێڵەرەوە.',
      },
      {
        id: 'ohp_db',
        nameKu: 'پرێسی شان بە دەمبڵ لە دانیشتندا',
        muscleGroupKu: 'شان',
        targetReps: '١٠',
        restSeconds: 75,
        defaultSets: 3,
        defaultWeightKg: 18,
        formTipKu: 'پشتت ڕێک بێت و ماسولکەی ناوەوە (کۆر) توند بگرە.',
      },
      {
        id: 'lateral_raise',
        nameKu: 'بەرزکردنەوەی تەنیشتی شان بە دەمبڵ',
        muscleGroupKu: 'شانی تەنیشت',
        targetReps: '١٢-١٥',
        restSeconds: 60,
        defaultSets: 4,
        defaultWeightKg: 10,
        formTipKu: 'قۆڵت کەمێک بچەمێنەرەوە و تا ئاستی شان بەرزی بکەرەوە.',
      },
      {
        id: 'tricep_pushdown',
        nameKu: 'پاڵنانی ترایسێپس بە کەیبڵ (گوریس)',
        muscleGroupKu: 'ترایسێپس',
        targetReps: '١٢-١٥',
        restSeconds: 60,
        defaultSets: 3,
        defaultWeightKg: 25,
        formTipKu: 'ئەنیشکت بجێگیر بکە لە تەنیشتی جەستەت و جووڵەکە کۆنترۆڵ بکە.',
      },
    ],
  },
  {
    id: 'pull_day',
    titleKu: 'ڕۆژی ڕاکێشان — پشت و بایسێپس',
    focusKu: 'پانی پشت · هێزی باڵ',
    estimatedMin: 50,
    imageUrl: '/src/assets/images/workout_strength_rack_1796592895088.jpg',
    exercises: [
      {
        id: 'lat_pulldown',
        nameKu: 'ڕاکێشانی لات بۆ سنگ (Lat Pulldown)',
        muscleGroupKu: 'پشت',
        targetReps: '١٠-١٢',
        restSeconds: 75,
        defaultSets: 4,
        defaultWeightKg: 55,
        formTipKu: 'سنگت بەرەو پێشەوە بکەرەوە و بە ماسولکەی پشت ڕایبکێشە نەک بە تەنها باڵ.',
      },
      {
        id: 'barbell_row',
        nameKu: 'ڕۆوی پشت بە باربێڵ لە چەمانەوەدا',
        muscleGroupKu: 'ناوەڕاستی پشت',
        targetReps: '٨-١٠',
        restSeconds: 90,
        defaultSets: 4,
        defaultWeightKg: 50,
        formTipKu: 'پشتت تەخت و ڕێک بێت و هەرگیز پشتت چەماوە مەکە.',
      },
      {
        id: 'seated_cable_row',
        nameKu: 'ڕاکێشانی کەیبڵ لە دانیشتندا',
        muscleGroupKu: 'پشت',
        targetReps: '١٢',
        restSeconds: 60,
        defaultSets: 3,
        defaultWeightKg: 45,
        formTipKu: 'لە کۆتایی ڕاکێشاندا کەمێک بوەستە و شانەکانت بەیەکەوە بنوسێنە.',
      },
      {
        id: 'bicep_curl',
        nameKu: 'کێشانی بایسێپس بە دەمبڵ',
        muscleGroupKu: 'بایسێپس',
        targetReps: '١٠-١٢',
        restSeconds: 60,
        defaultSets: 3,
        defaultWeightKg: 14,
        formTipKu: 'بێ جووڵاندنی شان و پشت دەمبڵەکان بەرز بکەرەوە.',
      },
    ],
  },
  {
    id: 'leg_day',
    titleKu: 'ڕۆژی قاچ — هێز و سووتاندنی کالۆری',
    focusKu: 'ماسولکەی خوارەوە · بەرزترین کالۆری سووتاندن',
    estimatedMin: 60,
    imageUrl: '/src/assets/images/workout_cardio_kettlebell_1796630939718.jpg',
    exercises: [
      {
        id: 'squat',
        nameKu: 'سکواتی باربێڵ (Barbell Squat)',
        muscleGroupKu: 'ڕان و سمت',
        targetReps: '٨-١٠',
        restSeconds: 120,
        defaultSets: 4,
        defaultWeightKg: 70,
        formTipKu: 'پاژنەی پێت لە زەوی مەبڕە و ئەژنۆکانت هاوتەریبی پەنجەی پێت بن.',
      },
      {
        id: 'leg_press',
        nameKu: 'لێگ پرێس (Leg Press)',
        muscleGroupKu: 'ڕان',
        targetReps: '١٢',
        restSeconds: 90,
        defaultSets: 3,
        defaultWeightKg: 120,
        formTipKu: 'لە سەرەوە ئەژنۆکانت بە تەواوی قوفڵ مەکە.',
      },
      {
        id: 'rdl',
        nameKu: 'دێدلیفتی ڕۆمانی بە دەمبڵ (RDL)',
        muscleGroupKu: 'پشتەوەی ڕان',
        targetReps: '١٠-١٢',
        restSeconds: 90,
        defaultSets: 3,
        defaultWeightKg: 24,
        formTipKu: 'سمتت بۆ دواوە ببە و کشان لە پشتەوەی ڕانتدا هەست پێ بکە.',
      },
      {
        id: 'plank',
        nameKu: 'پلانک و هەڵگرتنی ماسولکەی زگ',
        muscleGroupKu: 'زگ (Core)',
        targetReps: '٤٥ چرکە',
        restSeconds: 45,
        defaultSets: 3,
        defaultWeightKg: 0,
        formTipKu: 'لە سەرەوە تا پاژنەت یەک هێڵی ڕێک دروست بکە.',
      },
    ],
  },
];

export const MASCOT_LINES: Record<MascotMood, string[]> = {
  idle: [
    'ئامادەیت ئەمڕۆ ریکۆردێکی نوێ بشکێنین؟ پاڵەوان! 💪',
    'ئاو بخۆرەوە! ماسولکەکان بە ویشکی گەشە ناکەن 💧',
    'کیتۆ یان ماسولکە، گرنگ ئەوەیە بەردەوام بیت! 🔥',
  ],
  walking: [
    'پیاسەی ناو هۆڵ! هەر هەنگاوێک کالۆری دەسووتێنێت 🚶‍♂️🔥',
    'سەیرم بکە، ١٠ هەزار هەنگاو بە دوو خولەک تەواو دەکەم! 👟✨',
  ],
  poke_spin: [
    'ئای! بەنجەم لێ مەدە، ختووکەم دێت! 😂🖐️',
    'ئۆو! بەم بەنجە لێدانە ٣٠ کالۆری ترت سووتاند! 🔥😄',
    'هێی! من دۆستی تۆم نەک کیشەی بۆکسێن! 🥊😅',
  ],
  angry: [
    'تۆ چ کارت بە من دایە؟ بۆ خۆت ئازابە وەکو من، خۆت ڕێک بخەوە! 😤🔥',
  ],
  trip_dumbbell: [
    'ئای! ئەو دەمبڵە ١ کیلۆییە خەریک بوو بمشکێنێتەوە! 🏋️‍♂️😂',
    'کێ ئەم دەمبڵەی لێرە داناوە؟ خۆم وا نەکەوتم، زەوی لەرزا! 🤣',
  ],
  dramatic_squat: [
    'یەک... دوو... ئەژنۆکانم دەڵێن تکایە بووەستە! 🔥💦',
    'سکواتی قووڵ! سەیری ئەم شێوازە هونەرییەم بکە، تەنها هەڵسانەوە ماوە 😅',
  ],
  sweat_buckets: [
    'ئەگەر ئەم ئارەقکردنەوەیە پارە بووایە ئێستا لە دوبەی بووم! 💦😂',
    'زۆر گەرم بوو! بەس چەورییەکان خەریکە دەتوێنەوە 🔥',
  ],
  burger_panic: [
    'ئۆو نا! ئەم بەرگرە نانی تێدایە! کیتۆ ڕزگارم بکە! 🍔😱',
    'فڕێی بدە! سەموون دوژمنی کیتۆسیسە، بڕۆ کەبابی بێ نان بخۆ! 🥩🚨',
  ],
  laugh_500: [
    'ئەوەندە پێم پێکەنیت ٥٠٠ کالۆریت سووتاند! 😂🔥',
    'پێکەنین باشترین کاردیۆی جیهانە، بەردەوام بە! 🤣💪',
  ],
  pr_celebration: [
    'وااااو! ڕیکۆردێکی نوێت شکاند! تۆ ئەفسانەیت! 🎉🏆',
    'ئافەرین پاڵەوان! کاتی ئاهەنگگێڕان و پڕۆتین خواردنە! 🎊💪',
  ],
};

export const POKE_LINES: string[] = [
  'ئای! بەنجەم لێ مەدە، ختووکەم دێت! 😂🖐️',
  'هێی! من دۆستی تۆم نەک کیشەی بۆکسێن! 🥊😅',
  'ئۆو! بەو پەنجە لێدانە ٣٠ کالۆری ترت پێ سووتاندم! 🔥🤣',
  'جارێکی تر بەنجەم لێ بدەیت دەچم سەموونت بۆ دەهێنم! 🥖😱',
  'ئافەرین، دەستت خێراترە لە ئامێرەکانی هۆڵ! 💪😂',
  'تکایە بە نەرمی، تازە لە سکوات تەواو بووم! 😅🏋️‍♂️',
  'هەرچەندە بەنجەم لێ بدەیت، ورەم دانابەزێت! 🔥😎',
];
