import { useState, useMemo } from 'react';
import { History } from 'lucide-react';
import { formatTimestamp, getPlayerName, type Translations } from '../i18n/translations';
import type { HistoryEntry, Language } from '../types';

type HistoryFilter = 'all' | 'points' | 'items' | 'system';

interface HistoryViewProps {
  history: HistoryEntry[];
  language: Language;
  t: Translations;
}

export function HistoryView({ history, language, t }: HistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    if (filter === 'points') {
      return history.filter(
        (h) =>
          h.type === 'challenge_awarded' ||
          h.type === 'reward_redeemed' ||
          h.type === 'penalty_applied'
      );
    }
    if (filter === 'items') {
      return history.filter(
        (h) =>
          h.type === 'item_added' ||
          h.type === 'item_edited' ||
          h.type === 'item_deleted' ||
          h.type === 'reward_paid_toggled'
      );
    }
    return history.filter(
      (h) => h.type === 'undo' || h.type === 'reset_scores' || h.type === 'reset_all'
    );
  }, [history, filter]);

  const describeEntry = (entry: HistoryEntry): string => {
    const targetName = entry.targetPlayer ? getPlayerName(entry.targetPlayer) : '';
    const runnerUpName = entry.secondaryPlayer ? getPlayerName(entry.secondaryPlayer) : undefined;
    const catLabel =
      entry.category === 'challenge'
        ? t.categoryChallenge
        : entry.category === 'reward'
          ? t.categoryReward
          : entry.category === 'penalty'
            ? t.categoryPenalty
            : '';

    switch (entry.type) {
      case 'challenge_awarded':
        return t.actionChallengeAwarded(
          targetName,
          runnerUpName,
          entry.secondaryDelta ?? undefined
        );
      case 'reward_redeemed':
        return t.actionRewardRedeemed(targetName);
      case 'penalty_applied':
        return t.actionPenaltyApplied(targetName);
      case 'item_added':
        return t.actionItemAdded(catLabel);
      case 'item_edited':
        return t.actionItemEdited(catLabel);
      case 'item_deleted':
        return t.actionItemDeleted(catLabel);
      case 'reward_paid_toggled':
        return entry.note === 'paid' ? t.actionRewardPaid : t.actionRewardUnpaid;
      case 'undo':
        return t.actionUndo;
      case 'reset_scores':
        return t.actionResetScores;
      case 'reset_all':
        return t.actionResetAll;
    }
  };

  const filterButtons: { id: HistoryFilter; label: string }[] = [
    { id: 'all', label: t.filterAll },
    { id: 'points', label: t.filterPoints },
    { id: 'items', label: t.filterItems },
    { id: 'system', label: t.filterSystem },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5e8d7]">
            {t.historyTitle}
          </h2>
          <p className="mt-1 text-sm text-[#f5e8d7]/70 leading-relaxed">{t.historySubtitle}</p>
        </div>

        <div
          role="group"
          aria-label={t.historyTitle}
          className="inline-flex items-center rounded-full bg-[#1f1621]/75 border border-white/10 p-1 self-start sm:self-auto"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#f5e8d7] text-[#2c2320] font-bold shadow-sm'
                    : 'text-[#f5e8d7]/70 hover:text-[#f5e8d7]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl border border-dashed border-white/20 px-6 py-12 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#f5e8d7]/70">
            <History className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#f5e8d7]">{t.emptyHistoryTitle}</h3>
          <p className="mt-1.5 text-sm text-[#f5e8d7]/65 max-w-sm mx-auto leading-relaxed">
            {t.emptyHistoryBody}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 px-5 py-3 border-b border-white/10 bg-[#1f1621]/50 text-xs font-semibold text-[#f5e8d7]/65">
            <span>{t.historyColAction}</span>
            <span>{t.historyColBy}</span>
            <span className="text-right">{t.historyColChange}</span>
            <span className="text-right">{t.historyColDate}</span>
          </div>

          <ul className="divide-y divide-white/[0.07]">
            {filtered.map((entry) => {
              const localizedTitle =
                entry.itemTitle?.[language] ||
                entry.itemTitle?.en ||
                entry.itemTitle?.pt ||
                entry.itemTitle?.tl ||
                null;
              const deltaText =
                entry.delta === null
                  ? t.noChange
                  : entry.delta > 0
                    ? `+${entry.delta} ${t.pointsUnit}`
                    : `−${Math.abs(entry.delta)} ${t.pointsUnit}`;
              const deltaColor =
                entry.delta === null
                  ? 'text-[#f5e8d7]/45'
                  : entry.delta > 0
                    ? 'text-emerald-300'
                    : entry.type === 'reward_redeemed'
                      ? 'text-amber-300'
                      : 'text-rose-300';

              return (
                <li
                  key={entry.id}
                  className="px-5 py-4 flex flex-col gap-1.5 md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-3 md:block">
                      <p className="text-sm font-medium text-[#f5e8d7] leading-snug">
                        {describeEntry(entry)}
                      </p>
                      <span
                        className={`md:hidden font-display text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${deltaColor}`}
                      >
                        {deltaText}
                      </span>
                    </div>
                    {localizedTitle && (
                      <p className="mt-0.5 text-sm text-[#f5e8d7]/70 truncate">
                        {localizedTitle}
                      </p>
                    )}
                    {entry.note &&
                      entry.type !== 'reward_paid_toggled' && (
                        <p className="mt-0.5 text-xs text-[#f5e8d7]/50 tabular-nums">
                          {entry.note}
                        </p>
                      )}
                  </div>

                  <div className="text-xs md:text-sm text-[#f5e8d7]/60 md:text-[#f5e8d7] md:font-medium flex items-center gap-1.5 md:block">
                    <span>{entry.actorName}</span>
                    <span className="md:hidden" aria-hidden="true">
                      ·
                    </span>
                    <span className="md:hidden text-[#f5e8d7]/50 tabular-nums">
                      {formatTimestamp(entry.timestamp, language)}
                    </span>
                  </div>

                  <div
                    className={`hidden md:block text-right font-display text-sm font-bold tabular-nums whitespace-nowrap ${deltaColor}`}
                  >
                    {deltaText}
                  </div>

                  <div className="hidden md:block text-right text-xs text-[#f5e8d7]/55 tabular-nums whitespace-nowrap">
                    {formatTimestamp(entry.timestamp, language)}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
