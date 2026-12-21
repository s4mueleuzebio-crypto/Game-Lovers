import { useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface ConfirmModalProps {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  children?: ReactNode;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

export function ConfirmModal({
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  children,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [working, setWorking] = useState(false);

  const handleConfirm = async () => {
    setWorking(true);
    try {
      await onConfirm();
    } finally {
      setWorking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !working) onCancel();
      }}
    >
      <div className="animate-surface-in w-full max-w-md rounded-3xl bg-[#2a1f2d] border border-white/15 p-6 shadow-2xl">
        <h2
          id="confirm-modal-title"
          className="font-display text-xl font-bold text-[#f5e8d7]"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#f5e8d7]/75 leading-relaxed">{body}</p>

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={working}
            className="btn-tap flex-1 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 px-4 text-sm font-semibold text-[#f5e8d7]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={working}
            className={`btn-tap flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold disabled:opacity-60 ${
              destructive
                ? 'bg-rose-500 hover:bg-rose-400 text-white'
                : 'bg-[#f5e8d7] hover:bg-[#efe0cb] text-[#2c2320]'
            }`}
          >
            {working && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ResetModalProps {
  t: Translations;
  onConfirm: (mode: 'scores' | 'all') => Promise<void>;
  onCancel: () => void;
}

export function ResetGameModal({ t, onConfirm, onCancel }: ResetModalProps) {
  const [mode, setMode] = useState<'scores' | 'all'>('all');

  return (
    <ConfirmModal
      title={t.confirmResetTitle}
      body={t.confirmResetBody}
      confirmLabel={t.confirmResetButton}
      cancelLabel={t.cancel}
      destructive
      onConfirm={() => onConfirm(mode)}
      onCancel={onCancel}
    >
      <div className="space-y-2.5" role="radiogroup" aria-label={t.confirmResetTitle}>
        <button
          type="button"
          role="radio"
          aria-checked={mode === 'all'}
          onClick={() => setMode('all')}
          className={`w-full text-left rounded-2xl border p-3.5 transition-colors ${
            mode === 'all'
              ? 'border-rose-400/60 bg-rose-500/15'
              : 'border-white/10 bg-[#1f1621]/60 hover:bg-white/10'
          }`}
        >
          <p className="text-sm font-bold text-[#f5e8d7]">{t.resetModeEverything}</p>
          <p className="mt-0.5 text-xs text-[#f5e8d7]/65 leading-relaxed">
            {t.resetModeEverythingHint}
          </p>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={mode === 'scores'}
          onClick={() => setMode('scores')}
          className={`w-full text-left rounded-2xl border p-3.5 transition-colors ${
            mode === 'scores'
              ? 'border-[#f5e8d7]/60 bg-white/10'
              : 'border-white/10 bg-[#1f1621]/60 hover:bg-white/10'
          }`}
        >
          <p className="text-sm font-bold text-[#f5e8d7]">{t.resetModeScoresOnly}</p>
          <p className="mt-0.5 text-xs text-[#f5e8d7]/65 leading-relaxed">
            {t.resetModeScoresOnlyHint}
          </p>
        </button>
      </div>
    </ConfirmModal>
  );
}
