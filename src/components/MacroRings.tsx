import React from 'react';
import { motion } from 'motion/react';

interface RingItem {
  labelKu: string;
  current: number;
  target: number;
  unitKu: string;
  color: string;
  subNoteKu: string;
}

interface MacroRingsProps {
  calories: number;
  calorieTarget: number;
  protein: number;
  proteinTarget: number;
  carbsOrNet: number;
  carbsTarget: number;
  fats: number;
  fatsTarget: number;
  ketoMode: boolean;
}

const SingleRing: React.FC<{ item: RingItem; index: number }> = ({ item, index }) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const ratio = item.target > 0 ? Math.min(1, item.current / item.target) : 0;
  const dashOffset = circumference * (1 - ratio);
  const overLimit = item.current > item.target;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md p-4 flex items-center gap-4"
    >
      <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="8"
            fill="none"
          />
          <motion.circle
            cx="48"
            cy="48"
            r={radius}
            stroke={overLimit ? '#F43F5E' : item.color}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-base font-bold text-white font-mono-num tabular-nums leading-none">
            {Math.round(item.current)}
          </span>
          <span className="text-[10px] text-slate-400 mt-1">{item.unitKu}</span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <h4 className="text-sm font-bold text-white truncate">{item.labelKu}</h4>
        <div className="text-xs text-slate-300 font-mono-num tabular-nums">
          ئامانج: {Math.round(item.target)} {item.unitKu}
        </div>
        <p className={`text-[11px] truncate ${overLimit ? 'text-rose-400' : 'text-slate-400'}`}>
          {item.subNoteKu}
        </p>
      </div>
    </motion.div>
  );
};

export const MacroRings: React.FC<MacroRingsProps> = ({
  calories,
  calorieTarget,
  protein,
  proteinTarget,
  carbsOrNet,
  carbsTarget,
  fats,
  fatsTarget,
  ketoMode,
}) => {
  const remainingCal = calorieTarget - calories;
  const ketoTarget = ketoMode ? Math.min(carbsTarget, 25) : carbsTarget;

  const rings: RingItem[] = [
    {
      labelKu: 'کالۆری ڕۆژانە',
      current: calories,
      target: calorieTarget,
      unitKu: 'کالۆری',
      color: '#A3E635',
      subNoteKu:
        remainingCal >= 0
          ? `${Math.round(remainingCal)} کالۆری ماوە`
          : `${Math.abs(Math.round(remainingCal))} کالۆری زیادە`,
    },
    {
      labelKu: 'پڕۆتین',
      current: protein,
      target: proteinTarget,
      unitKu: 'گرام',
      color: '#22D3EE',
      subNoteKu:
        protein >= proteinTarget
          ? 'ئامانجی پڕۆتین تەواوبوو'
          : `${Math.round(proteinTarget - protein)} گرام ماوە`,
    },
    {
      labelKu: ketoMode ? 'کاربی ساف (کیتۆ)' : 'کاربۆهایدرات',
      current: carbsOrNet,
      target: ketoTarget,
      unitKu: 'گرام',
      color: ketoMode ? '#34D399' : '#A78BFA',
      subNoteKu: ketoMode
        ? carbsOrNet <= ketoTarget
          ? 'دۆخی کیتۆسیس چالاکە'
          : 'سنووری کاربی کیتۆ تێپەڕی'
        : `${Math.max(0, Math.round(ketoTarget - carbsOrNet))} گرام ماوە`,
    },
    {
      labelKu: 'چەوری تەندروست',
      current: fats,
      target: fatsTarget,
      unitKu: 'گرام',
      color: '#FB923C',
      subNoteKu:
        fats <= fatsTarget
          ? `${Math.round(fatsTarget - fats)} گرام ماوە`
          : 'زیاتر لە ئامانجی ڕۆژانە',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {rings.map((ring, idx) => (
        <SingleRing key={ring.labelKu} item={ring} index={idx} />
      ))}
    </div>
  );
};
