import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Flame, Sparkles } from 'lucide-react';
import { MascotColor, MascotMood, MascotStyle } from '../types/fitness';
import { MascotSvg } from './MascotCompanion';

interface BeforeAfterMascotCardProps {
  mascotStyle: MascotStyle;
  mascotColor: MascotColor;
  onAngryClick: (mood: MascotMood, text?: string) => void;
}

const ANGRY_TEXT = 'تۆ چ کارت بە من دایە؟ بۆ خۆت ئازابە وەکو من، خۆت ڕێک بخەوە!';

export const BeforeAfterMascotCard: React.FC<BeforeAfterMascotCardProps> = ({
  mascotStyle,
  mascotColor,
  onAngryClick,
}) => {
  const [viewMode, setViewMode] = useState<'compare' | 'before' | 'after'>('compare');
  const [sliderValue, setSliderValue] = useState(100); // 0 = Before (150 kg), 100 = After (60 kg)
  const [cardAngry, setCardAngry] = useState(false);

  const handleCardPoke = () => {
    setCardAngry(true);
    onAngryClick('angry', ANGRY_TEXT);
    window.setTimeout(() => setCardAngry(false), 4500);
  };

  const morphedWeight = Math.round(150 - (sliderValue / 100) * 90);
  const morphedShape: 'heavy_150' | 'fit_60' = sliderValue < 50 ? 'heavy_150' : 'fit_60';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -2 }}
      className={`rounded-2xl border transition-colors backdrop-blur-md p-5 sm:p-6 space-y-5 cursor-pointer ${
        cardAngry
          ? 'border-rose-500/70 bg-rose-950/25 shadow-[0_0_30px_rgba(244,63,94,0.2)]'
          : 'border-slate-800/90 bg-slate-900/75 hover:border-slate-700'
      }`}
      onClick={handleCardPoke}
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-[#A3E635]" />
            <span>گۆڕانکاریی ڕاستەقینە · کلیک بکە لەسەر کارتەکە!</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            پێشتر و ئێستا: لە ١٥٠ کیلۆوە بۆ ٦٠ کیلۆ
          </h3>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/85 border border-slate-800 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {[
            { id: 'compare', labelKu: 'بەراورد' },
            { id: 'before', labelKu: 'ڕابردوو (١٥٠ کگم)' },
            { id: 'after', labelKu: 'ئێستا (٦٠ کگم)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                const mode = tab.id as 'compare' | 'before' | 'after';
                setViewMode(mode);
                if (mode === 'before') setSliderValue(0);
                if (mode === 'after') setSliderValue(100);
              }}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === tab.id
                  ? 'bg-[#A3E635] text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.labelKu}
            </button>
          ))}
        </div>
      </div>

      {/* Angry Speech Bubble Banner When Clicked */}
      <AnimatePresence>
        {cardAngry && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -6 }}
            className="rounded-2xl border border-rose-500/60 bg-rose-500/15 px-4 py-3 text-sm sm:text-base font-extrabold text-rose-200 flex items-center gap-3"
          >
            <Flame className="w-5 h-5 text-rose-400 shrink-0 animate-bounce" />
            <span>«{ANGRY_TEXT}»</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Transformation Stage */}
      {viewMode === 'compare' ? (
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* BEFORE 150 KG */}
          <div className="md:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col items-center text-center gap-2 overflow-visible">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-bold text-[#FB923C]">ڕابردوو (پێشتر)</span>
              <span className="font-mono-num tabular-nums font-extrabold text-[#FB923C]">
                ١٥٠ کیلۆ
              </span>
            </div>
            <MascotSvg
              styleType={mascotStyle}
              color={mascotColor}
              mood={cardAngry ? 'angry' : 'sweat_buckets'}
              size={136}
              bodyShape="heavy_150"
            />
            <p className="text-xs text-slate-400">
              زۆر قەڵەو و ماندوو · بەرگر و شەکر ڕۆژانە
            </p>
          </div>

          {/* Animated Arrow Bridge */}
          <div className="md:col-span-1 flex flex-col items-center justify-center gap-1 py-1">
            <motion.div
              animate={{ x: [0, -6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-10 h-10 rounded-full bg-[#A3E635]/15 border border-[#A3E635]/40 text-[#A3E635] flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.div>
            <span className="text-[11px] font-bold text-[#A3E635] font-mono-num tabular-nums">
              -٩٠ کگم
            </span>
          </div>

          {/* AFTER 60 KG */}
          <div className="md:col-span-5 rounded-2xl border border-[#A3E635]/30 bg-slate-950/70 p-4 flex flex-col items-center text-center gap-2 overflow-visible">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-bold text-[#A3E635]">ئێستا (دوای ڕێجیم)</span>
              <span className="font-mono-num tabular-nums font-extrabold text-[#A3E635]">
                ٦٠ کیلۆ
              </span>
            </div>
            <MascotSvg
              styleType={mascotStyle}
              color={mascotColor}
              mood={cardAngry ? 'angry' : 'pr_celebration'}
              size={136}
              bodyShape="fit_60"
            />
            <p className="text-xs text-slate-300">
              شێوەڕێک و بەهێز · کیتۆ و هۆڵی ڕۆژانە
            </p>
          </div>
        </div>
      ) : (
        /* Focused Single-Stage Morph Preview */
        <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-6 flex flex-col items-center text-center gap-3 overflow-visible">
          <div className="text-xs text-slate-400">
            {morphedShape === 'heavy_150' ? 'دۆخی ڕابردوو (زۆر قەڵەو)' : 'دۆخی ئێستا (زۆر شێوەڕێک)'}
          </div>
          <div
            className={`text-3xl font-extrabold font-mono-num tabular-nums ${
              morphedShape === 'heavy_150' ? 'text-[#FB923C]' : 'text-[#A3E635]'
            }`}
          >
            {morphedWeight} کیلۆ
          </div>
          <MascotSvg
            styleType={mascotStyle}
            color={mascotColor}
            mood={cardAngry ? 'angry' : morphedShape === 'heavy_150' ? 'sweat_buckets' : 'pr_celebration'}
            size={156}
            weightMorph={sliderValue / 100}
          />
        </div>
      )}

      {/* Smooth Interactive Morph Slider */}
      <div
        className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-3 space-y-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">گۆڕانکاریی ڕاستەوخۆ ڕابکێشە:</span>
          <span className="font-mono-num tabular-nums font-bold text-[#22D3EE]">
            کێشی ئێستای نیشاندراو: {morphedWeight} کیلۆ ({morphedShape === 'heavy_150' ? 'پێشتر' : 'ئێستا'})
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold text-[#FB923C] whitespace-nowrap">١٥٠ کگم</span>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSliderValue(v);
              setViewMode(v < 50 ? 'before' : 'after');
            }}
            className="w-full accent-[#A3E635] cursor-pointer"
          />
          <span className="text-[11px] font-bold text-[#A3E635] whitespace-nowrap">٦٠ کگم</span>
        </div>
      </div>
    </motion.div>
  );
};
