import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'אירעה שגיאה בלתי צפויה' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#081229] text-white flex items-center justify-center p-6" dir="rtl">
          <div className="max-w-md w-full bg-[#112042] border border-white/15 rounded-3xl p-8 text-center">
            <h1 className="text-2xl font-display font-bold mb-3">משהו השתבש בחיבור</h1>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              ניתן לרענן את המסך או לאפס את החיבור כדי להמשיך בחידון.
            </p>
            <button
              type="button"
              onClick={() => {
                sessionStorage.clear();
                window.location.href = '/';
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>חזור למסך הראשי</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
