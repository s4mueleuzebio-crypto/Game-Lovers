import { Undo2, RotateCcw, ArrowRight, Plus } from 'lucide-react';
import {
  formatTimestamp,
  getPlayerName,
  type Translations,
} from '../i18n/translations';
import type {
  HistoryEntry,
  ItemCategory,
  Language,
  PlayerId,
  TabId,
  UndoSnapshot,
} from '../types';

interface ScoreboardViewProps {
  scores: Record<PlayerId, number>;
  popTarget: PlayerId | 'both' | null;
  challengesCount: number;
  rewardsCount: number;
  penaltiesCount: number;
  history: HistoryEntry[];
  lastUndo: UndoSnapshot | null;
  language: Language;
  t: Translations;
  onNavigateTab: (tab: TabId) => void;
  onOpenAdd: (category: ItemCategory) => void;
  onRequestUndo: () => void;
  onRequestReset: () => void;
}

export function ScoreboardView({
  scores,
  popTarget,
  challengesCount,
  rewardsCount,
  penaltiesCount,
  history,
  lastUndo,
  language,
  t,
  onNavigateTab,
  onOpenAdd,
  onRequestUndo,
  onRequestReset,
}: ScoreboardViewProps) {
  const m = scores.melissa;
  const s = scores.samuel;
  const diff = Math.abs(m - s);
  const leader: PlayerId | 'tie' = m > s ? 'melissa' : s > m ? 'samuel' : 'tie';

  const totalPos = Math.max(m, 0) + Math.max(s, 0);
  const pctM = totalPos === 0 ? 50 : Math.round((Math.max(m, 0) / totalPos) * 100);
  const pctS = 100 - pctM;

  const recent = history.slice(0, 5);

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

  return (
    <div className="space-y-6">
      {/* Melissa Bee & Samuel Panda Score Cards */}
      <section aria-label={t.scoreboardHeading}>
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
          {/* Melissa Card (Bee Pink) */}
          <div className="bg-[#f9a8c3] text-[#3b1f2b] rounded-3xl p-5 sm:p-6 flex flex-col items-center text-center shadow-xl">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/40 border border-[#3b1f2b]/10 flex items-center justify-center text-4xl sm:text-5xl shadow-inner mb-3">
              🐝
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-none">
              Melissa
            </h2>
            <div className="mt-3 pt-2.5 w-full border-t border-[#3b1f2b]/10">
              <div
                className={`font-display text-4xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none ${
                  popTarget === 'melissa' || popTarget === 'both' ? 'score-pop' : ''
                }`}
              >
                {m}
              </div>
              <span className="mt-1 inline-block text-[11px] font-bold uppercase tracking-wider opacity-65">
                {t.pointsUnit}
              </span>
            </div>
          </div>

          {/* Samuel Card (Panda Cream) */}
          <div className="bg-[#f5e8d7] text-[#2c2320] rounded-3xl p-5 sm:p-6 flex flex-col items-center text-center shadow-xl">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-black/5 border border-[#2c2320]/10 flex items-center justify-center text-4xl sm:text-5xl shadow-inner mb-3">
              🐼
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-none">
              Samuel
            </h2>
            <div className="mt-3 pt-2.5 w-full border-t border-[#2c2320]/10">
              <div
                className={`font-display text-4xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none ${
                  popTarget === 'samuel' || popTarget === 'both' ? 'score-pop' : ''
                }`}
              >
                {s}
              </div>
              <span className="mt-1 inline-block text-[11px] font-bold uppercase tracking-wider opacity-65">
                {t.pointsUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Comparison Progress Bar & Lead Status */}
        <div className="mt-5">
          <div className="flex justify-between text-xs font-bold mb-1.5 px-1 tabular-nums">
            <span className="text-[#f9a8c3]">🐝 {pctM}%</span>
            <span className="text-[#f5e8d7]">{pctS}% 🐼</span>
          </div>
          <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-[#1f1621]/85 border border-white/10 shadow-inner">
            <div
              className="h-full bg-[#f9a8c3] transition-all duration-500 ease-out"
              style={{ width: `${pctM}%` }}
            />
            <div
              className="h-full bg-[#f5e8d7] transition-all duration-500 ease-out"
              style={{ width: `${pctS}%` }}
            />
          </div>
          <p className="text-center text-xs sm:text-sm font-medium text-[#f5e8d7]/85 mt-2.5">
            {leader === 'tie'
              ? t.tied
              : `${t.aheadBy(getPlayerName(leader), diff)} ${leader === 'melissa' ? '🐝' : '🐼'}`}
          </p>
        </div>
      </section>

      {/* Section overview & quick create */}
      <section aria-label={t.overviewTitle} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('challenges')}
            className="text-left group flex-1 min-w-0"
          >
            <span className="block text-xs font-semibold text-emerald-300">
              {t.tabChallenges}
            </span>
            <span className="mt-1 block font-display text-2xl font-bold text-[#f5e8d7] tabular-nums group-hover:underline">
              {challengesCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAdd('challenge')}
            aria-label={t.addChallenge}
            className="btn-tap inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/15 border border-emerald-400/25 text-emerald-200 hover:bg-emerald-400/25 shrink-0"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('rewards')}
            className="text-left group flex-1 min-w-0"
          >
            <span className="block text-xs font-semibold text-amber-300">
              {t.tabRewards}
            </span>
            <span className="mt-1 block font-display text-2xl font-bold text-[#f5e8d7] tabular-nums group-hover:underline">
              {rewardsCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAdd('reward')}
            aria-label={t.addReward}
            className="btn-tap inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/25 text-amber-200 hover:bg-amber-400/25 shrink-0"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('penalties')}
            className="text-left group flex-1 min-w-0"
          >
            <span className="block text-xs font-semibold text-rose-300">
              {t.tabPenalties}
            </span>
            <span className="mt-1 block font-display text-2xl font-bold text-[#f5e8d7] tabular-nums group-hover:underline">
              {penaltiesCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAdd('penalty')}
            aria-label={t.addPenalty}
            className="btn-tap inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-400/15 border border-rose-400/25 text-rose-200 hover:bg-rose-400/25 shrink-0"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Controls: Undo & Reset */}
      <section aria-label={t.quickActions} className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRequestUndo}
          disabled={!lastUndo}
          className="btn-tap inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#f5e8d7] disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{lastUndo ? t.undoLastAction : t.nothingToUndo}</span>
        </button>

        <button
          type="button"
          onClick={onRequestReset}
          className="btn-tap inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/35 px-4 py-2.5 text-sm font-semibold text-[#f5e8d7]/80 hover:text-rose-200 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.resetGame}</span>
        </button>
      </section>

      {/* Recent Activity */}
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <h3 className="text-sm font-semibold text-[#f5e8d7]">{t.recentActivityTitle}</h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#f5e8d7]/70 hover:text-[#f5e8d7] transition-colors whitespace-nowrap"
            >
              <span>{t.viewAllHistory}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-[#f5e8d7]/55">
            {t.noRecentActivity}
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.07]">
            {recent.map((entry) => {
              const title = entry.itemTitle?.[language];
              const deltaColor =
                entry.delta === null
                  ? 'text-[#f5e8d7]/55'
                  : entry.delta > 0
                    ? 'text-emerald-300'
                    : entry.type === 'reward_redeemed'
                      ? 'text-amber-300'
                      : 'text-rose-300';
              const deltaText =
                entry.delta === null
                  ? t.noChange
                  : entry.delta > 0
                    ? `+${entry.delta}`
                    : `−${Math.abs(entry.delta)}`;

              return (
                <li
                  key={entry.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f5e8d7] truncate">
                      {describeEntry(entry)}
                      {title ? ` · ${title}` : ''}
                    </p>
                    <p className="mt-0.5 text-xs text-[#f5e8d7]/55">
                      {entry.actorName} · {formatTimestamp(entry.timestamp, language)}
                    </p>
                  </div>
                  <span
                    className={`font-display text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${deltaColor}`}
                  >
                    {deltaText}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
