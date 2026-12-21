import { Cloud, CloudOff, Loader2, AlertCircle } from 'lucide-react';
import type { SyncStatus } from '../types';
import type { Translations } from '../i18n/translations';

interface SyncIndicatorProps {
  status: SyncStatus;
  t: Translations;
}

export function SyncIndicator({ status, t }: SyncIndicatorProps) {
  const config: Record<
    SyncStatus,
    { label: string; colorClass: string; Icon: typeof Cloud; spin?: boolean }
  > = {
    connecting: {
      label: t.syncConnecting,
      colorClass: 'text-amber-300',
      Icon: Loader2,
      spin: true,
    },
    synced: {
      label: t.syncSynced,
      colorClass: 'text-emerald-300',
      Icon: Cloud,
    },
    saving: {
      label: t.syncSaving,
      colorClass: 'text-sky-300',
      Icon: Loader2,
      spin: true,
    },
    offline: {
      label: t.syncOffline,
      colorClass: 'text-[#f5e8d7]/65',
      Icon: CloudOff,
    },
    error: {
      label: t.syncError,
      colorClass: 'text-rose-300',
      Icon: AlertCircle,
    },
  };

  const { label, colorClass, Icon, spin } = config[status];

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${colorClass}`}
      title={label}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${spin ? 'animate-spin' : ''}`} aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}
