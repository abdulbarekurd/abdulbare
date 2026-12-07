import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  Loader2,
  X,
  RefreshCw,
  CheckCircle2,
  Flame,
} from 'lucide-react';

export interface AnalyzedFoodPhotoResult {
  nameKu: string;
  servingLabel: string;
  ingredientsKu: string[];
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
  ketoVerdictKu: string;
}

interface CameraFoodScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onResultReady?: (result: AnalyzedFoodPhotoResult) => Promise<void> | void;
  actionButtonLabelKu?: string;
}

function resizeImageToBase64(
  source: HTMLVideoElement | HTMLImageElement,
  naturalWidth: number,
  naturalHeight: number
): { previewDataUrl: string; base64: string; mimeType: 'image/jpeg' } {
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(naturalWidth || 1, naturalHeight || 1));
  const w = Math.max(1, Math.round(naturalWidth * scale));
  const h = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, 0, 0, w, h);
  }
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = dataUrl.split(',')[1] || '';
  return { previewDataUrl: dataUrl, base64, mimeType: 'image/jpeg' };
}

export const CameraFoodScanner: React.FC<CameraFoodScannerProps> = ({
  isOpen,
  onClose,
  onResultReady,
  actionButtonLabelKu = 'تۆمارکردن بۆ ژەمەکانی ئەمڕۆ',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [note, setNote] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzedFoodPhotoResult | null>(null);
  const [savingAction, setSavingAction] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopCamera();
      setCameraError(null);
      setPreviewUrl(null);
      setImagePayload(null);
      setResult(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('وێبگەڕەکەت پشتگیری کامێرای ڕاستەوخۆ ناکات. دەتوانیت وێنە باربکەیت.');
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode } },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
      } catch {
        setCameraError('دەسەڵاتی کامێرا نەدراوە یان کامێرا نەدۆزرایەوە. تکایە ڕێگەبدە یان وێنەیەک هەڵبژێرە.');
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPreviewUrl(null);
      setImagePayload(null);
      setResult(null);
      setAnalyzeError(null);
      setCameraError(null);
      setNote('');
    }
  }, [isOpen, stopCamera]);

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const processed = resizeImageToBase64(video, video.videoWidth, video.videoHeight);
    setPreviewUrl(processed.previewDataUrl);
    setImagePayload({ base64: processed.base64, mimeType: processed.mimeType });
    stopCamera();
    setResult(null);
    setAnalyzeError(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setCameraError(null);
    setResult(null);
    setAnalyzeError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const processed = resizeImageToBase64(img, img.width, img.height);
        setPreviewUrl(processed.previewDataUrl);
        setImagePayload({ base64: processed.base64, mimeType: processed.mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAnalyze = async () => {
    if (!imagePayload) return;
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await fetch('/api/ai/analyze-food-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'شیکردنەوەی وێنەکە سەرکەوتوو نەبوو.');
      setResult(data as AnalyzedFoodPhotoResult);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'هەڵەیەک لە شیکردنەوەدا ڕوویدا.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!result || !onResultReady) return;
    setSavingAction(true);
    try {
      await onResultReady(result);
      onClose();
    } finally {
      setSavingAction(false);
    }
  };

  if (!isOpen) return null;

  const netCarbs = result ? Math.max(0, Math.round(result.carbs - result.fiber)) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl border border-slate-700/90 bg-[#0D131C] p-5 sm:p-6 space-y-5 shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#A3E635]/15 text-[#A3E635] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                پشکنەری زیرەکی وێنەی خواردن
              </h3>
              <p className="text-xs text-slate-400">
                وێنە بگرە یان باربکە بۆ ناسینەوەی پێکهاتە و کالۆری
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="داخستن"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Viewport / Preview */}
        <div className="relative rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden aspect-[4/3] flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
          />

          {previewUrl && !cameraActive && (
            <img
              src={previewUrl}
              alt="وێنەی خواردن"
              className="w-full h-full object-cover"
            />
          )}

          {!cameraActive && !previewUrl && (
            <div className="p-6 text-center space-y-3">
              <Camera className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300">
                کامێرا بکەرەوە یان وێنەیەک لە ئامێرەکەتەوە هەڵبژێرە
              </p>
              {cameraError && (
                <p className="text-xs text-rose-400 max-w-sm mx-auto">{cameraError}</p>
              )}
            </div>
          )}

          {cameraActive && (
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCapturePhoto}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#A3E635] text-slate-950 font-extrabold text-xs shadow-lg hover:brightness-110 flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>گرتنی وێنە</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = facingMode === 'environment' ? 'user' : 'environment';
                  setFacingMode(next);
                  startCamera(next);
                }}
                aria-label="گۆڕینی کامێرا"
                className="min-h-[46px] min-w-[46px] rounded-xl bg-slate-900/90 border border-slate-700 text-white flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Source Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => startCamera(facingMode)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 bg-slate-800/90 hover:border-[#A3E635] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#A3E635]" />
            <span>{cameraActive ? 'دووبارەکردنەوەی کامێرا' : 'کردنەوەی کامێرا'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 bg-slate-800/90 hover:border-[#22D3EE] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#22D3EE]" />
            <span>بارکردنی وێنە</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* Optional Note + Analyze Trigger */}
        {imagePayload && !result && (
          <div className="space-y-3">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="تێبینی ئارەزوومەندانە (بۆ نموونە: بە ڕۆنی زەیتوون لێنراوە)"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500"
            />
            {analyzeError && <p className="text-xs text-rose-400">{analyzeError}</p>}
            <button
              type="button"
              disabled={analyzing}
              onClick={handleAnalyze}
              className="w-full min-h-[46px] rounded-xl bg-[#22D3EE] text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{analyzing ? 'خەریکی شیکردنەوەی وێنەکەیە...' : 'شیکردنەوەی خواردن بە زیرەکی دەستکرد'}</span>
            </button>
          </div>
        )}

        {/* Analysis Result */}
        {result && (
          <div className="rounded-2xl border border-slate-700/80 bg-slate-950/80 p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-extrabold text-white">{result.nameKu}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{result.servingLabel}</p>
              </div>
              <div className="text-left font-mono-num tabular-nums">
                <div className="text-lg font-extrabold text-[#A3E635]">{Math.round(result.calories)}</div>
                <div className="text-[10px] text-slate-400">کالۆری</div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center font-mono-num tabular-nums">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-xs font-bold text-[#22D3EE]">{Math.round(result.protein)}گ</div>
                <div className="text-[10px] text-slate-400">پڕۆتین</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-xs font-bold text-emerald-400">{netCarbs}گ</div>
                <div className="text-[10px] text-slate-400">کاربی ساف</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-xs font-bold text-slate-200">{Math.round(result.fiber)}گ</div>
                <div className="text-[10px] text-slate-400">ڕیشاڵ</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-xs font-bold text-[#FB923C]">{Math.round(result.fats)}گ</div>
                <div className="text-[10px] text-slate-400">چەوری</div>
              </div>
            </div>

            {result.ingredientsKu?.length > 0 && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-300 block">پێکهاتە ناسراوەکان:</span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {result.ingredientsKu.join(' · ')}
                </p>
              </div>
            )}

            <div className="flex items-start gap-2 text-xs text-slate-300 pt-1 border-t border-slate-800/80">
              <Flame className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" />
              <span>{result.ketoVerdictKu}</span>
            </div>

            {onResultReady && (
              <button
                type="button"
                disabled={savingAction}
                onClick={handleConfirmAction}
                className="w-full min-h-[44px] rounded-xl bg-[#A3E635] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{savingAction ? 'تۆمار دەکرێت...' : actionButtonLabelKu}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
