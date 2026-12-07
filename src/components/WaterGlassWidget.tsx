import React from 'react';
import { motion } from 'motion/react';
import { Droplets, Minus, Plus } from 'lucide-react';

interface WaterGlassWidgetProps {
  cups: number;
  targetCups: number;
  onChangeCups: (next: number) => void;
}

export const WaterGlassWidget: React.FC<WaterGlassWidgetProps> = ({
  cups,
  targetCups,
  onChangeCups,
}) => {
  const safeTarget = Math.max(1, targetCups);
  const pct = Math.min(100, Math.round((cups / safeTarget) * 100));
  const liters = (cups * 0.25).toFixed(2);
  const targetLiters = (safeTarget * 0.25).toFixed(1);

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#22D3EE]" />
            <span>ئاوی خواردنەوە</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            ئامانج: {safeTarget} پەرداخ · {targetLiters} لیتر
          </p>
        </div>
        <div className="text-left">
          <div className="text-xl font-bold text-[#22D3EE] font-mono-num tabular-nums">
            {cups} / {safeTarget}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-num tabular-nums">
            {liters} لیتر
          </div>
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Animated Glass Vessel */}
        <div className="relative w-20 h-28 rounded-b-2xl rounded-t-md border-2 border-cyan-400/40 bg-slate-950/70 overflow-hidden shrink-0 shadow-[0_0_24px_rgba(34,211,238,0.12)]">
          <motion.div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-500/80 via-cyan-400/70 to-sky-300/60"
            initial={false}
            animate={{ height: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          >
            <motion.div
              className="absolute -top-1.5 left-0 right-0 h-3 bg-cyan-200/40 rounded-full"
              animate={{ x: [-6, 6, -6] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-white drop-shadow font-mono-num tabular-nums">
              {pct}%
            </span>
          </div>
        </div>

        {/* Cup Controls */}
        <div className="flex-1 space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            {cups >= safeTarget
              ? 'بژیت! ئاوی پێویستی ئەمڕۆت خواردەوە، جەستەت بە تەواوی شێدارە.'
              : `هێشتا ${safeTarget - cups} پەرداخی تر ماوە بۆ گەیشتن بە ئامانجی ئەمڕۆ.`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeCups(Math.min(40, cups + 1))}
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#22D3EE] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>١ پەرداخ</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeCups(Math.max(0, cups - 1))}
              aria-label="کەمکردنەوەی پەرداخێک"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
