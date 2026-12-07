import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Palette,
  ChevronDown,
  ChevronUp,
  Laugh,
  Footprints,
} from 'lucide-react';
import { MascotColor, MascotMood, MascotStyle } from '../types/fitness';
import { MASCOT_LINES, POKE_LINES } from '../data/kurdishFoods';

interface MascotCompanionProps {
  mood: MascotMood;
  customBubbleText?: string | null;
  mascotStyle: MascotStyle;
  mascotColor: MascotColor;
  onTriggerMood: (mood: MascotMood, text?: string) => void;
  onUpdateCustomization: (style: MascotStyle, color: MascotColor) => void;
}

const ACCENT_HEX: Record<MascotColor, { primary: string; glow: string; labelKu: string }> = {
  lime: { primary: '#A3E635', glow: 'rgba(163,230,53,0.35)', labelKu: 'سەوزی نیۆن' },
  cyan: { primary: '#22D3EE', glow: 'rgba(34,211,238,0.35)', labelKu: 'شینی سایبەر' },
  orange: { primary: '#FB923C', glow: 'rgba(251,146,60,0.35)', labelKu: 'پرتەقاڵی گەرم' },
};

const STYLE_LABELS: { value: MascotStyle; labelKu: string }[] = [
  { value: 'panda', labelKu: 'پاندای هۆڵ' },
  { value: 'blob', labelKu: 'بلۆبی ماسولکە' },
  { value: 'tiger', labelKu: 'پڵنگی کیتۆ' },
];

const FUNNY_MOODS: MascotMood[] = [
  'trip_dumbbell',
  'dramatic_squat',
  'sweat_buckets',
  'burger_panic',
  'laugh_500',
];

export const MascotSvg: React.FC<{
  styleType: MascotStyle;
  color: MascotColor;
  mood: MascotMood;
  size?: number;
  isWalking?: boolean;
  facingDir?: 1 | -1;
  bodyShape?: 'normal' | 'heavy_150' | 'fit_60';
  /** Optional continuous 0..1 morph (0 = 150 kg chubby, 1 = 60 kg slim). Overrides bodyShape if provided. */
  weightMorph?: number;
}> = ({
  styleType,
  color,
  mood,
  size = 104,
  isWalking = false,
  facingDir = 1,
  bodyShape = 'normal',
  weightMorph,
}) => {
  const accent = ACCENT_HEX[color].primary;

  const bodyFill =
    mood === 'angry'
      ? styleType === 'panda'
        ? '#FEE2E2'
        : styleType === 'tiger'
        ? '#EA580C'
        : '#EF4444'
      : styleType === 'panda'
      ? '#F8FAFC'
      : styleType === 'tiger'
      ? '#FB923C'
      : accent;

  const earAndLimbFill =
    styleType === 'panda'
      ? '#1E293B'
      : styleType === 'tiger'
      ? '#7C2D12'
      : '#0F172A';

  const bellyFill =
    styleType === 'panda'
      ? '#E2E8F0'
      : styleType === 'tiger'
      ? '#FEF3C7'
      : 'rgba(255,255,255,0.22)';

  // Smooth morph ratio: 0 = heavy 150 kg, 0.55 = normal, 1 = fit 60 kg
  const morph =
    weightMorph !== undefined
      ? Math.max(0, Math.min(1, weightMorph))
      : bodyShape === 'heavy_150'
      ? 0
      : bodyShape === 'fit_60'
      ? 1
      : 0.58;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const bodyWidth = Math.round(lerp(112, 64, morph));
  const bodyX = Math.round(70 - bodyWidth / 2);
  const bodyHeight = Math.round(lerp(92, 82, morph));
  const bodyY = Math.round(lerp(32, 34, morph));
  const bodyRx = Math.round(lerp(48, 30, morph));

  const bellyRx = Math.round(lerp(40, 16, morph));
  const bellyRy = Math.round(lerp(28, 15, morph));

  const earLeftX = Math.round(lerp(36, 44, morph));
  const earRightX = Math.round(lerp(104, 96, morph));
  const footLeftX = Math.round(lerp(46, 54, morph));
  const footRightX = Math.round(lerp(94, 86, morph));
  const footRx = Math.round(lerp(14, 11, morph));
  const shadowRx = Math.round(lerp(48, 28, morph));

  // Strictly upright, zero-spin, zero-squash animations (never rotateY or negative scaleX!)
  const bodyAnim = (() => {
    if (mood === 'angry') {
      return {
        x: [-4, 4, -4, 4, -2, 2, 0],
        y: [0, -6, 0, -6, 0, -3, 0],
        rotate: [-3, 3, -3, 3, 0],
        scale: [1, 1.04, 1, 1.04, 1],
      };
    }
    if (mood === 'poke_spin') {
      // Friendly startled hop & wiggle when poked (NO spinning!)
      return {
        y: [0, -12, 0, -7, 0],
        rotate: [0, -5, 5, -3, 0],
        scale: [1, 1.05, 0.98, 1.03, 1],
      };
    }
    switch (mood) {
      case 'walking':
        return {
          y: [0, -5, 0, -5, 0],
          rotate: [facingDir * 2 - 2, facingDir * 2 + 2, facingDir * 2 - 2],
        };
      case 'trip_dumbbell':
        return {
          rotate: [0, 6, -12, -8, 4, 0],
          y: [0, -5, 4, 3, -2, 0],
          x: [0, 3, -5, -3, 2, 0],
        };
      case 'dramatic_squat':
        return {
          scaleY: [1, 0.84, 0.8, 0.84, 1.02, 1],
          scaleX: [1, 1.06, 1.08, 1.06, 0.98, 1],
          y: [0, 8, 10, 8, -2, 0],
        };
      case 'sweat_buckets':
        return {
          y: [0, 4, 0, 4, 0],
          scaleY: [1, 0.96, 1, 0.96, 1],
        };
      case 'burger_panic':
        return {
          x: [0, -4, 4, -4, 4, 0],
          y: [0, -7, -2, -7, 0],
          rotate: [0, -4, 4, -4, 0],
        };
      case 'laugh_500':
        return {
          rotate: [0, -6, 6, -6, 6, -3, 0],
          y: [0, -6, 0, -6, 0, -3, 0],
          scale: [1, 1.04, 0.99, 1.04, 1],
        };
      case 'pr_celebration':
        return {
          y: [0, -14, 0, -10, 0],
          rotate: [0, -5, 5, 0],
          scale: [1, 1.06, 1, 1.04, 1],
        };
      default:
        return isWalking
          ? {
              y: [0, -5, 0, -5, 0],
              rotate: [facingDir * 2 - 2, facingDir * 2 + 2, facingDir * 2 - 2],
            }
          : {
              y: [0, -4, 0],
              scaleY: [1, 1.02, 1],
            };
    }
  })();

  const animDuration =
    mood === 'angry'
      ? 0.65
      : mood === 'poke_spin'
      ? 0.85
      : mood === 'walking' || isWalking
      ? 0.55
      : mood === 'idle'
      ? 2.6
      : 1.1;

  // Subtle eye gaze offset toward walking direction (replaces body flipping)
  const pupilOffset = isWalking || mood === 'walking' ? facingDir * 1.8 : 0;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="-32 -32 204 196"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={bodyAnim}
      transition={{
        duration: animDuration,
        repeat:
          mood === 'idle' || mood === 'walking' || isWalking || mood === 'angry'
            ? Infinity
            : 1,
        ease: 'easeInOut',
      }}
      className="select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] overflow-visible"
    >
      {/* Ground Shadow */}
      <motion.ellipse
        cx="70"
        cy="128"
        animate={{ rx: shadowRx }}
        transition={{ duration: 0.35 }}
        ry="7"
        fill="rgba(0,0,0,0.35)"
      />

      {/* Ears */}
      {styleType !== 'blob' && (
        <>
          <circle cx={earLeftX} cy="36" r="14" fill={earAndLimbFill} />
          <circle cx={earRightX} cy="36" r="14" fill={earAndLimbFill} />
          {styleType === 'tiger' && (
            <>
              <circle cx={earLeftX} cy="36" r="7" fill="#FDE68A" />
              <circle cx={earRightX} cy="36" r="7" fill="#FDE68A" />
            </>
          )}
        </>
      )}

      {/* Body */}
      <motion.rect
        animate={{
          x: bodyX,
          y: bodyY,
          width: bodyWidth,
          height: bodyHeight,
          rx: bodyRx,
        }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        fill={bodyFill}
      />

      {/* Belly */}
      <motion.ellipse
        cx="70"
        cy="91"
        animate={{ rx: bellyRx, ry: bellyRy }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        fill={bellyFill}
      />

      {/* Fit 60kg toned core line */}
      {morph >= 0.85 && (
        <path
          d="M62 84 L62 98 M78 84 L78 98 M64 91 L76 91"
          stroke="rgba(15,23,42,0.22)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Tiger Stripes */}
      {styleType === 'tiger' && (
        <g stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round">
          <path d="M64 38 L66 46" />
          <path d="M70 36 L70 47" />
          <path d="M76 38 L74 46" />
          <path d={`M${bodyX + 4} 76 L${bodyX + 13} 79`} />
          <path d={`M${bodyX + bodyWidth - 4} 76 L${bodyX + bodyWidth - 13} 79`} />
        </g>
      )}

      {/* Gym Headband */}
      <path
        d={`M${bodyX + 3} 50 Q70 43 ${bodyX + bodyWidth - 3} 50 L${
          bodyX + bodyWidth - 4
        } 58 Q70 51 ${bodyX + 4} 58 Z`}
        fill={mood === 'angry' ? '#EF4444' : accent}
      />

      {/* Panda Eye Patches */}
      {styleType === 'panda' && (
        <>
          <ellipse cx="52" cy="68" rx="11" ry="13" transform="rotate(-12 52 68)" fill="#1E293B" />
          <ellipse cx="88" cy="68" rx="11" ry="13" transform="rotate(12 88 68)" fill="#1E293B" />
        </>
      )}

      {/* Eyes based on mood */}
      {mood === 'angry' ? (
        <>
          <circle cx="52" cy="69" r="5" fill="#EF4444" />
          <circle cx="88" cy="69" r="5" fill="#EF4444" />
          <circle cx="52" cy="69" r="2.2" fill="#FFFFFF" />
          <circle cx="88" cy="69" r="2.2" fill="#FFFFFF" />
          {/* Furrowed V-shaped angry eyebrows */}
          <path
            d="M42 58 L60 65 M98 58 L80 65"
            stroke="#0F172A"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'laugh_500' ? (
        <g stroke={styleType === 'panda' ? '#FFFFFF' : '#0F172A'} strokeWidth="3.2" strokeLinecap="round">
          <path d="M46 69 Q52 61 58 69" />
          <path d="M82 69 Q88 61 94 69" />
        </g>
      ) : mood === 'poke_spin' || mood === 'burger_panic' || mood === 'trip_dumbbell' ? (
        <>
          <circle cx="52" cy="68" r="6.5" fill="#FFFFFF" />
          <circle cx="88" cy="68" r="6.5" fill="#FFFFFF" />
          <circle cx={52 + pupilOffset} cy="68" r="2.6" fill="#0F172A" />
          <circle cx={88 + pupilOffset} cy="68" r="2.6" fill="#0F172A" />
        </>
      ) : (
        <>
          <circle
            cx={52 + pupilOffset}
            cy="68"
            r="4.8"
            fill={styleType === 'panda' ? '#FFFFFF' : '#0F172A'}
          />
          <circle
            cx={88 + pupilOffset}
            cy="68"
            r="4.8"
            fill={styleType === 'panda' ? '#FFFFFF' : '#0F172A'}
          />
          <circle cx={53.5 + pupilOffset} cy="66.5" r="1.6" fill="#FFFFFF" />
          <circle cx={89.5 + pupilOffset} cy="66.5" r="1.6" fill="#FFFFFF" />
        </>
      )}

      {/* Rosy / Angry Cheeks */}
      <ellipse
        cx="40"
        cy="78"
        rx="5.5"
        ry="3.2"
        fill={mood === 'angry' ? '#EF4444' : '#FB7185'}
        opacity={mood === 'angry' ? 0.9 : 0.65}
      />
      <ellipse
        cx="100"
        cy="78"
        rx="5.5"
        ry="3.2"
        fill={mood === 'angry' ? '#EF4444' : '#FB7185'}
        opacity={mood === 'angry' ? 0.9 : 0.65}
      />

      {/* Nose & Mouth */}
      <ellipse cx="70" cy="75" rx="4.5" ry="3" fill="#0F172A" />
      {mood === 'angry' ? (
        <path
          d="M57 88 Q70 79 83 88 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.8"
        />
      ) : mood === 'laugh_500' || mood === 'pr_celebration' ? (
        <path d="M58 82 Q70 95 82 82 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="2.5" />
      ) : mood === 'burger_panic' || mood === 'sweat_buckets' || mood === 'poke_spin' ? (
        <ellipse cx="70" cy="86" rx="7" ry="5.5" fill="#0F172A" />
      ) : mood === 'dramatic_squat' ? (
        <path d="M62 86 Q70 81 78 86" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
      ) : (
        <path d="M61 81 Q70 89 79 81" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
      )}

      {/* Arms */}
      {mood === 'pr_celebration' || mood === 'poke_spin' ? (
        <>
          <path
            d={`M${bodyX + 2} 74 Q${bodyX - 14} 48 ${bodyX - 4} 38`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={`M${bodyX + bodyWidth - 2} 74 Q${bodyX + bodyWidth + 14} 48 ${
              bodyX + bodyWidth + 4
            } 38`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'angry' ? (
        <>
          <path
            d={`M${bodyX + 2} 74 Q${bodyX - 14} 64 ${bodyX - 8} 52`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={`M${bodyX + bodyWidth - 2} 74 Q${bodyX + bodyWidth + 14} 64 ${
              bodyX + bodyWidth + 8
            } 52`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <motion.path
            d={`M${bodyX + 2} 78 Q${bodyX - 12} 86 ${bodyX - 4} 98`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
            animate={isWalking || mood === 'walking' ? { rotate: [-12, 12, -12] } : { rotate: 0 }}
            transition={{ duration: 0.45, repeat: Infinity }}
            style={{ originX: `${bodyX + 2}px`, originY: '78px' }}
          />
          <motion.path
            d={`M${bodyX + bodyWidth - 2} 78 Q${bodyX + bodyWidth + 12} 86 ${
              bodyX + bodyWidth + 4
            } 98`}
            stroke={earAndLimbFill}
            strokeWidth="12"
            strokeLinecap="round"
            animate={isWalking || mood === 'walking' ? { rotate: [12, -12, 12] } : { rotate: 0 }}
            transition={{ duration: 0.45, repeat: Infinity }}
            style={{ originX: `${bodyX + bodyWidth - 2}px`, originY: '78px' }}
          />
        </>
      )}

      {/* Animated Walking Feet */}
      <motion.ellipse
        cx={footLeftX}
        cy="120"
        rx={footRx}
        ry="7"
        fill={earAndLimbFill}
        animate={
          isWalking || mood === 'walking'
            ? { y: [0, -7, 0], x: [-3, 4, -3] }
            : { y: 0, x: 0 }
        }
        transition={{ duration: 0.4, repeat: Infinity }}
      />
      <motion.ellipse
        cx={footRightX}
        cy="120"
        rx={footRx}
        ry="7"
        fill={earAndLimbFill}
        animate={
          isWalking || mood === 'walking'
            ? { y: [-7, 0, -7], x: [4, -3, 4] }
            : { y: 0, x: 0 }
        }
        transition={{ duration: 0.4, repeat: Infinity }}
      />

      {/* Angry Steam Puffs */}
      {mood === 'angry' && (
        <g fill="#EF4444">
          <motion.circle
            cx="14"
            cy="34"
            r="6"
            animate={{ y: [0, -10], opacity: [0.9, 0], scale: [0.8, 1.3] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
          <motion.circle
            cx="126"
            cy="34"
            r="6"
            animate={{ y: [0, -10], opacity: [0.9, 0], scale: [0.8, 1.3] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: 0.2 }}
          />
          <path d="M18 18 L28 24 M26 14 L20 26" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {/* Mood Props: Tiny Dumbbell */}
      {mood === 'trip_dumbbell' && (
        <g transform="translate(2, 108)">
          <rect x="4" y="5" width="18" height="4" rx="2" fill="#94A3B8" />
          <rect x="0" y="1" width="6" height="12" rx="2" fill={accent} />
          <rect x="20" y="1" width="6" height="12" rx="2" fill={accent} />
        </g>
      )}

      {/* Mood Props: Giant Burger */}
      {(mood === 'burger_panic' || morph < 0.25) && mood !== 'angry' && (
        <g transform="translate(106, 20)">
          <path d="M2 16 Q16 2 30 16 Z" fill="#F59E0B" />
          <rect x="1" y="16" width="30" height="4" rx="2" fill="#22C55E" />
          <rect x="2" y="20" width="28" height="5" rx="2" fill="#78350F" />
          <rect x="2" y="25" width="28" height="5" rx="2" fill="#D97706" />
        </g>
      )}

      {/* Mood Props: Sweat Droplets */}
      {(mood === 'sweat_buckets' || mood === 'dramatic_squat' || morph < 0.25) && mood !== 'angry' && (
        <g fill="#38BDF8">
          <motion.path
            d="M16 44 C16 44 11 52 16 55 C21 52 16 44 16 44 Z"
            animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          <motion.path
            d="M124 48 C124 48 119 56 124 59 C129 56 124 48 124 48 Z"
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: 0.3 }}
          />
        </g>
      )}

      {/* Mood Props: Cheerful Sparkle Stars on Poke */}
      {mood === 'poke_spin' && (
        <g fill={accent}>
          <circle cx="30" cy="18" r="4" />
          <circle cx="70" cy="10" r="3.5" />
          <circle cx="110" cy="18" r="4" />
        </g>
      )}

      {/* Mood Props: Laughing Tears */}
      {mood === 'laugh_500' && (
        <g fill="#38BDF8">
          <circle cx="38" cy="70" r="3.5" />
          <circle cx="102" cy="70" r="3.5" />
        </g>
      )}
    </motion.svg>
  );
};

export const MascotCompanion: React.FC<MascotCompanionProps> = ({
  mood,
  customBubbleText,
  mascotStyle,
  mascotColor,
  onTriggerMood,
  onUpdateCustomization,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);

  // Strict viewport-bounded coordinates (always LTR pixel space from left=0)
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [roaming, setRoaming] = useState(true);
  const [roamX, setRoamX] = useState(16);
  const [facingDir, setFacingDir] = useState<1 | -1>(1);
  const [isWalking, setIsWalking] = useState(false);
  const [pokeIndex, setPokeIndex] = useState(0);

  const safeMargin = 16;
  const companionWidth = Math.min(284, Math.max(220, viewportWidth - safeMargin * 2));
  const minSafeX = safeMargin;
  const maxSafeX = Math.max(safeMargin, viewportWidth - companionWidth - safeMargin);
  const clampedRoamX = Math.min(maxSafeX, Math.max(minSafeX, roamX));

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setViewportWidth(w);
      const nextWidth = Math.min(284, Math.max(220, w - safeMargin * 2));
      const nextMax = Math.max(safeMargin, w - nextWidth - safeMargin);
      setRoamX((prev) => Math.min(nextMax, Math.max(safeMargin, prev)));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Safe bounded roaming inside viewport (upright walking only, zero spin)
  useEffect(() => {
    if (!roaming || minimized || showCustomize || mood === 'angry') {
      setIsWalking(false);
      return;
    }

    const walkStep = () => {
      const span = Math.max(0, maxSafeX - minSafeX);
      const nextX = Math.round(minSafeX + Math.random() * span);

      setRoamX((prevX) => {
        setFacingDir(nextX >= prevX ? 1 : -1);
        return Math.min(maxSafeX, Math.max(minSafeX, nextX));
      });
      setIsWalking(true);

      window.setTimeout(() => {
        setIsWalking(false);
      }, 2100);
    };

    const initialTimer = window.setTimeout(walkStep, 1400);
    const interval = window.setInterval(walkStep, 5000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [roaming, minimized, showCustomize, mood, minSafeX, maxSafeX]);

  const lines = MASCOT_LINES[mood] || MASCOT_LINES.idle;
  const bubbleText =
    customBubbleText ||
    (isWalking ? MASCOT_LINES.walking[0] : lines[0]);
  const accent = ACCENT_HEX[mascotColor];

  const handlePokeMascot = () => {
    const line = POKE_LINES[pokeIndex % POKE_LINES.length];
    const nextCount = pokeIndex + 1;
    setPokeIndex(nextCount);

    if (nextCount % 4 === 0) {
      confetti({
        particleCount: 32,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
    onTriggerMood('poke_spin', line);
  };

  const handleFunnyMove = () => {
    const pick = FUNNY_MOODS[Math.floor(Math.random() * FUNNY_MOODS.length)];
    const pool = MASCOT_LINES[pick];
    const line = pool[Math.floor(Math.random() * pool.length)];
    if (pick === 'laugh_500') {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.8 },
      });
    }
    onTriggerMood(pick, line);
  };

  if (minimized) {
    return (
      <div className="fixed bottom-[72px] lg:bottom-5 left-4 z-40">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="کردنەوەی دۆستی وەرزشی"
          className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-2xl hover:border-[#A3E635]/60 transition-all cursor-pointer"
        >
          <MascotSvg styleType={mascotStyle} color={mascotColor} mood="idle" size={44} />
          <span className="text-xs font-semibold text-slate-200 whitespace-nowrap">دۆستی هۆڵ</span>
          <ChevronUp className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-[72px] lg:bottom-4 left-0 right-0 z-40 pointer-events-none"
      style={{ direction: 'ltr' }}
    >
      <motion.div
        animate={{ x: clampedRoamX }}
        transition={{ duration: 2.1, ease: 'easeInOut' }}
        style={{ width: companionWidth }}
        className="flex flex-col items-start"
      >
        {/* Speech Bubble (RTL Sorani inside) */}
        <div style={{ direction: 'rtl' }} className="pointer-events-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={bubbleText}
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`mb-2 rounded-2xl rounded-bl-sm backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs leading-relaxed text-right break-words ${
                mood === 'angry'
                  ? 'bg-rose-950/95 border border-rose-500 text-rose-100 font-bold shadow-[0_0_20px_rgba(244,63,94,0.35)]'
                  : 'bg-slate-900/95 border border-slate-700/90 text-slate-100'
              }`}
            >
              <p>{bubbleText}</p>
            </motion.div>
          </AnimatePresence>

          {/* Customization Popover */}
          <AnimatePresence>
            {showCustomize && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="mb-2 w-60 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700 p-3.5 shadow-2xl space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>ڕازاندنەوەی دۆستەکەت</span>
                  <button
                    type="button"
                    onClick={() => setShowCustomize(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    داخستن
                  </button>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400 block">جۆری کارەکتەر</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {STYLE_LABELS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => onUpdateCustomization(item.value, mascotColor)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                          mascotStyle === item.value
                            ? 'bg-[#A3E635] text-slate-950 font-semibold'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {item.labelKu}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400 block">ڕەنگی نیۆن</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(Object.keys(ACCENT_HEX) as MascotColor[]).map((cKey) => (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => onUpdateCustomization(mascotStyle, cKey)}
                        className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-all cursor-pointer ${
                          mascotColor === cKey
                            ? 'border-white bg-slate-800 text-white'
                            : 'border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ACCENT_HEX[cKey].primary }}
                        />
                        <span className="truncate">{ACCENT_HEX[cKey].labelKu.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mascot Stage + Controls (Full-body visible, zero spin, zero distortion) */}
        <div className="flex items-end gap-2 pointer-events-auto" style={{ direction: 'rtl' }}>
          <button
            type="button"
            onClick={handlePokeMascot}
            title="بەنجەی لێ بدە!"
            className="relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] rounded-2xl p-1 active:scale-95 transition-transform shrink-0 overflow-visible"
            style={{
              filter:
                mood === 'angry'
                  ? 'drop-shadow(0 0 22px rgba(239,68,68,0.55))'
                  : `drop-shadow(0 0 18px ${accent.glow})`,
            }}
          >
            <MascotSvg
              styleType={mascotStyle}
              color={mascotColor}
              mood={mood}
              size={96}
              isWalking={isWalking}
              facingDir={facingDir}
            />
          </button>

          <div className="flex flex-col gap-1.5 pb-1">
            <button
              type="button"
              onClick={handleFunnyMove}
              title="جوڵەی کۆمیدی"
              className="min-h-[32px] px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200 hover:border-[#A3E635] hover:text-[#A3E635] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Laugh className="w-3.5 h-3.5" />
              <span>پێکەنین</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRoaming((r) => !r)}
                title={roaming ? 'وەستاندنی گەڕان' : 'گەڕان بە شاشەدا'}
                className={`min-h-[32px] min-w-[32px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  roaming
                    ? 'bg-[#A3E635]/15 border-[#A3E635]/50 text-[#A3E635]'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-400 hover:text-white'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowCustomize((prev) => !prev)}
                title="ڕازاندنەوەی دۆست"
                className="min-h-[32px] min-w-[32px] rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTriggerMood('pr_celebration', 'ئەمڕۆش بە هێزەوە دەیبەینەوە! 💪🎉')}
                title="هاندان"
                className="min-h-[32px] min-w-[32px] rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-[#A3E635] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                title="بچووککردنەوە"
                className="min-h-[32px] min-w-[32px] rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
