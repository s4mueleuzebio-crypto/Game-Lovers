import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  dismissLabel: string;
}

export function ToastStack({ toasts, onDismiss, dismissLabel }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 left-4 right-4 z-50 flex flex-col items-center gap-2 pointer-events-none md:bottom-6 md:left-auto md:right-6 md:items-end"
    >
      {toasts.map((toast) => {
        const tone =
          toast.kind === 'success'
            ? {
                bg: 'bg-[#1f1621]/95 border-emerald-400/25 text-[#f5e8d7]',
                Icon: CheckCircle2,
                iconColor: 'text-emerald-300',
              }
            : toast.kind === 'warning'
              ? {
                  bg: 'bg-[#2a171c]/95 border-rose-400/30 text-[#f5e8d7]',
                  Icon: AlertTriangle,
                  iconColor: 'text-rose-300',
                }
              : toast.kind === 'error'
                ? {
                    bg: 'bg-[#361116]/95 border-rose-400/40 text-rose-100',
                    Icon: AlertCircle,
                    iconColor: 'text-rose-300',
                  }
                : {
                    bg: 'bg-[#1f1621]/95 border-white/15 text-[#f5e8d7]',
                    Icon: Info,
                    iconColor: 'text-[#f9a8c3]',
                  };

        const { Icon } = tone;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-surface-in flex w-full max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-md ${tone.bg}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${tone.iconColor}`} aria-hidden="true" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={dismissLabel}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#f5e8d7]/65 hover:bg-white/10 hover:text-[#f5e8d7] transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
