import React from 'react';
import { motion } from 'motion/react';
import { Dumbbell, Flame, Bot, ShieldCheck } from 'lucide-react';
import { MascotSvg } from './MascotCompanion';

interface SignInLandingProps {
  onGoogleSignIn: () => void;
  signingIn: boolean;
  errorMsg: string | null;
}

export const SignInLanding: React.FC<SignInLandingProps> = ({
  onGoogleSignIn,
  signingIn,
  errorMsg,
}) => {
  return (
    <div className="min-h-screen bg-[#080B10] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones */}
      <header className="border-b border-slate-800/80 bg-[#080B10]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a href="#top" className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            ZindooFit
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0">
              تایبەتمەندییەکان
            </a>
            <a href="#keto" className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0">
              سیستەمی کیتۆ
            </a>
            <a href="#coach" className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0">
              یارمەتیدەری تۆ
            </a>
            <a href="#gym" className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0">
              ڕاهێنانی هۆڵ
            </a>
          </nav>

          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={signingIn}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#A3E635] text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {signingIn ? 'چاوەڕوانبە...' : 'چوونەژوورەوە لە ڕێگەی گۆگڵ'}
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <main id="top" className="flex-1 flex flex-col justify-center">
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div className="absolute inset-0">
            <img
              src="/src/assets/images/hero_gym_dark_1796592895631.jpg"
              alt="هۆڵی لەشجوانی مۆدێرن"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#080B10] via-[#080B10]/85 to-[#080B10]/70" />
          </div>

          <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>لەشجوانی</span>
                <span aria-hidden="true">·</span>
                <span>ڕێجیمی کیتۆ</span>
                <span aria-hidden="true">·</span>
                <span>کوردیی ناوەندی</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-[1.28] max-w-2xl">
                هاوڕێی زیرەکی تۆ بۆ هۆڵی وەرزش و ڕێجیمی کیتۆ
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                کالۆری و کاربۆهایدراتی ساف بژمێرە، خواردنە کوردییەکان تۆمار بکە، ڕاهێنانەکانت بە کاتژمێری پشوو بەڕێوەببە و لەگەڵ «یارمەتیدەری تۆ» پلانی تەواوی ڕۆژانەت بەدەستبهێنە.
              </p>

              {errorMsg && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={signingIn}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#A3E635] text-slate-950 font-extrabold text-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-3 shadow-[0_0_28px_rgba(163,230,53,0.3)] cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>{signingIn ? 'خەریکی چوونەژوورەوەیە...' : 'چوونەژوورەوە لە ڕێگەی گۆگڵ'}</span>
                </button>
              </div>
            </motion.div>

            {/* Live Mascot Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/80 backdrop-blur-md p-6 sm:p-8 flex flex-col items-center text-center gap-5"
            >
              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 px-4 py-2.5 text-sm text-slate-200">
                «ئەوەندە پێم پێکەنیت ٥٠٠ کالۆریت سووتاند! 😂🔥»
              </div>
              <MascotSvg styleType="panda" color="lime" mood="laugh_500" size={148} />
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">دۆستی کۆمیدیی هۆڵەکەت</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  هەمیشە لەگەڵتدایە، گاڵتەت لەگەڵ دەکات و لە کاتی شکاندنی ڕیکۆردەکاندا ئاهەنگ دەگێڕێت.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Feature Pillars */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div id="keto" className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 space-y-3">
            <Flame className="w-6 h-6 text-[#A3E635]" />
            <h3 className="text-lg font-bold text-white">دۆخی کیتۆ و خواردنی کوردی</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              پێوانەی کاربۆهایدراتی ساف و پشکنینی کیتۆسیس لەگەڵ بنکەی خواردنی کوردی وەک کەباب، تیکە، ماست و زەڵاتە.
            </p>
          </div>

          <div id="coach" className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 space-y-3">
            <Bot className="w-6 h-6 text-[#22D3EE]" />
            <h3 className="text-lg font-bold text-white">یارمەتیدەری تۆ</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              ڕاهێنەری زیرەکی کوردی کە بە پێی کێش، باڵا و ئامانجەکەت پلانی تەواوی ژەمەکان و ڕاهێنانی هۆڵت بۆ دادەنێت.
            </p>
          </div>

          <div id="gym" className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 space-y-3">
            <Dumbbell className="w-6 h-6 text-[#FB923C]" />
            <h3 className="text-lg font-bold text-white">تۆماری ڕاهێنانی ڕاستەوخۆ</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              تۆمارکردنی کێش و دووبارەکردنەوە، کاتژمێری پشوو لە نێوان سێتەکاندا و ئاهەنگی ڕیکۆردی کەسی نوێ.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
