import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'هەڵەیەکی چاوەڕواننەکراو ڕوویدا.' };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'هەڵەیەک لە کارکردنی ئەپڵیکەیشنەکەدا ڕوویدا. تکایە پەڕەکە نوێ بکەرەوە.';
      if (this.state.errorMessage.includes('permission') || this.state.errorMessage.includes('PERMISSION_DENIED')) {
        friendlyMsg = 'کێشەی دەسەڵاتی بنکەی زانیاری ڕوویدا. دڵنیابە بە گۆگڵ چوویتەتە ژوورەوە و پەڕەکە نوێ بکەرەوە.';
      }
      return (
        <div className="min-h-screen bg-[#080B10] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-slate-900/80 p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">ببورە، کێشەیەک ڕوویدا</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{friendlyMsg}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#A3E635] text-slate-950 font-semibold text-sm hover:brightness-110 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>نوێکردنەوەی پەڕە</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
