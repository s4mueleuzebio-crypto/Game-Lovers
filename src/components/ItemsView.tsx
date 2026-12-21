import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import type { GameItem, ItemCategory, Language, PlayerId } from '../types';
import type { Translations } from '../i18n/translations';

interface ItemsViewProps {
  category: ItemCategory;
  items: GameItem[];
  scores: Record<PlayerId, number>;
  language: Language;
  t: Translations;
  onAdd: () => void;
  onEdit: (item: GameItem) => void;
  onApply: (item: GameItem, player: PlayerId) => void;
  onTogglePaid: (item: GameItem) => void;
  onDelete: (item: GameItem) => void;
}

export function ItemsView({
  category,
  items,
  scores,
  language,
  t,
  onAdd,
  onEdit,
  onApply,
  onTogglePaid,
  onDelete,
}: ItemsViewProps) {
  // Per-penalty selected player (matches the attached HTML interaction)
  const [penaltyTargets, setPenaltyTargets] = useState<Record<string, PlayerId>>({});

  const getPenaltyTarget = (id: string): PlayerId => penaltyTargets[id] ?? 'melissa';

  const meta = {
    challenge: {
      title: t.challengesTitle,
      subtitle: t.challengesSubtitle,
      addLabel: t.addChallenge,
      emptyTitle: t.emptyChallengesTitle,
      emptyBody: t.emptyChallengesBody,
      emptyEmoji: '🏆',
      borderClass: 'border-dashed border-white/20 hover:border-[#f5e8d7]/50 text-[#f5e8d7]/80 hover:text-[#f5e8d7]',
    },
    reward: {
      title: t.rewardsTitle,
      subtitle: t.rewardsSubtitle,
      addLabel: t.addReward,
      emptyTitle: t.emptyRewardsTitle,
      emptyBody: t.emptyRewardsBody,
      emptyEmoji: '🎁',
      borderClass: 'border-dashed border-white/20 hover:border-[#f5e8d7]/50 text-[#f5e8d7]/80 hover:text-[#f5e8d7]',
    },
    penalty: {
      title: t.penaltiesTitle,
      subtitle: t.penaltiesSubtitle,
      addLabel: t.addPenalty,
      emptyTitle: t.emptyPenaltiesTitle,
      emptyBody: t.emptyPenaltiesBody,
      emptyEmoji: '⚠️',
      borderClass: 'border-dashed border-rose-400/35 hover:border-rose-400/65 text-rose-200/85 hover:text-rose-100',
    },
  }[category];

  return (
    <div className="space-y-5">
      {/* Compact score context bar */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <span aria-hidden="true">🐝</span>
          <span className="font-medium text-[#f9a8c3]">Melissa</span>
          <span className="font-display font-bold tabular-nums text-[#f5e8d7]">
            {scores.melissa} {t.pointsUnit}
          </span>
        </div>
        <div className="h-4 w-px bg-white/15 shrink-0" aria-hidden="true" />
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display font-bold tabular-nums text-[#f5e8d7]">
            {scores.samuel} {t.pointsUnit}
          </span>
          <span className="font-medium text-[#f5e8d7]/80">Samuel</span>
          <span aria-hidden="true">🐼</span>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5e8d7]">
            {meta.title}
          </h2>
          <p className="mt-1 text-sm text-[#f5e8d7]/70 leading-relaxed max-w-xl">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Items Grid or Empty State */}
      {items.length === 0 ? (
        <div className="glass-card rounded-2xl border border-dashed border-white/20 px-6 py-12 text-center">
          <div className="text-4xl mb-3" aria-hidden="true">
            {meta.emptyEmoji}
          </div>
          <h3 className="text-base font-bold text-[#f5e8d7]">{meta.emptyTitle}</h3>
          <p className="mt-1.5 text-sm text-[#f5e8d7]/65 max-w-sm mx-auto leading-relaxed">
            {meta.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const title =
              item.title[language] || item.title.en || item.title.pt || item.title.tl;
            const description = item.description?.[language] || '';
            const freqLabel = t.freqLabels[item.frequency] ?? t.freqLabels.anytime;
            const melissaShort = category === 'reward' && scores.melissa < item.points;
            const samuelShort = category === 'reward' && scores.samuel < item.points;
            const selTarget = getPenaltyTarget(item.id);

            return (
              <article
                key={item.id}
                className={`glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-lg ${
                  category === 'penalty'
                    ? 'border-rose-400/25'
                    : item.paid
                      ? 'border-emerald-400/35'
                      : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="text-2xl leading-none mt-0.5 shrink-0" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#f5e8d7] leading-snug">
                          {title}
                        </h3>
                        {category === 'challenge' && (
                          <p className="mt-0.5 text-xs font-medium text-[#f5e8d7]/65">
                            {t.winnerLoseSummary(freqLabel, item.points, item.losePoints)}
                          </p>
                        )}
                      </div>
                    </div>

                    {category !== 'challenge' && (
                      <span
                        className={`shrink-0 font-display text-sm font-bold tabular-nums whitespace-nowrap px-2.5 py-1 rounded-lg border ${
                          category === 'penalty'
                            ? 'bg-rose-500/20 border-rose-400/30 text-rose-200'
                            : 'bg-[#1f1621]/75 border-white/10 text-[#f5e8d7]'
                        }`}
                      >
                        {category === 'penalty' ? `−${item.points}` : item.points} {t.pointsUnit}
                      </span>
                    )}
                  </div>

                  {description && (
                    <p className="mt-2 text-sm text-[#f5e8d7]/75 leading-relaxed">
                      {description}
                    </p>
                  )}

                  {category === 'reward' && item.paid && (
                    <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.paidLabel}</span>
                    </p>
                  )}
                </div>

                {/* Primary interactive controls */}
                {category === 'challenge' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onApply(item, 'melissa')}
                      className="btn-tap min-h-[44px] bg-[#f9a8c3] text-[#3b1f2b] font-bold py-2.5 px-3 rounded-xl text-sm flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <span aria-hidden="true">🐝</span>
                      <span>Melissa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onApply(item, 'samuel')}
                      className="btn-tap min-h-[44px] bg-[#f5e8d7] text-[#2c2320] font-bold py-2.5 px-3 rounded-xl text-sm flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <span aria-hidden="true">🐼</span>
                      <span>Samuel</span>
                    </button>
                  </div>
                )}

                {category === 'reward' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onApply(item, 'melissa')}
                      title={
                        melissaShort
                          ? t.insufficientPoints('Melissa', scores.melissa, item.points)
                          : `${t.redeemReward} — Melissa`
                      }
                      className={`btn-tap min-h-[44px] bg-[#f9a8c3] text-[#3b1f2b] font-bold py-2.5 px-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm ${
                        melissaShort ? 'opacity-65' : ''
                      }`}
                    >
                      <span aria-hidden="true">🐝</span>
                      <span>{t.redeemReward}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onApply(item, 'samuel')}
                      title={
                        samuelShort
                          ? t.insufficientPoints('Samuel', scores.samuel, item.points)
                          : `${t.redeemReward} — Samuel`
                      }
                      className={`btn-tap min-h-[44px] bg-[#f5e8d7] text-[#2c2320] font-bold py-2.5 px-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm ${
                        samuelShort ? 'opacity-65' : ''
                      }`}
                    >
                      <span aria-hidden="true">🐼</span>
                      <span>{t.redeemReward}</span>
                    </button>
                  </div>
                )}

                {category === 'penalty' && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-[#f5e8d7]/65">
                      {t.selectPlayerLabel}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPenaltyTargets((prev) => ({ ...prev, [item.id]: 'melissa' }))
                        }
                        aria-pressed={selTarget === 'melissa'}
                        className={`btn-tap flex-1 min-h-[44px] rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1 transition-all ${
                          selTarget === 'melissa'
                            ? 'bg-[#f9a8c3] text-[#3b1f2b] font-bold ring-2 ring-[#f9a8c3]/60'
                            : 'bg-[#1f1621]/70 text-[#f5e8d7]/70 border border-white/10 font-medium'
                        }`}
                      >
                        <span aria-hidden="true">🐝</span>
                        <span>Melissa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPenaltyTargets((prev) => ({ ...prev, [item.id]: 'samuel' }))
                        }
                        aria-pressed={selTarget === 'samuel'}
                        className={`btn-tap flex-1 min-h-[44px] rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1 transition-all ${
                          selTarget === 'samuel'
                            ? 'bg-[#f5e8d7] text-[#2c2320] font-bold ring-2 ring-[#f5e8d7]/60'
                            : 'bg-[#1f1621]/70 text-[#f5e8d7]/70 border border-white/10 font-medium'
                        }`}
                      >
                        <span aria-hidden="true">🐼</span>
                        <span>Samuel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApply(item, selTarget)}
                        className="btn-tap min-h-[44px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs sm:text-sm shadow-sm shrink-0"
                      >
                        {t.applyPenalty}
                      </button>
                    </div>
                  </div>
                )}

                {/* Secondary actions row: Paid toggle / Edit / Delete */}
                <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.07] gap-2">
                  {category === 'reward' ? (
                    <button
                      type="button"
                      onClick={() => onTogglePaid(item)}
                      className="text-xs font-semibold text-emerald-300/85 hover:text-emerald-200 transition-colors"
                    >
                      {item.paid ? t.unmarkPaid : t.markPaid}
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#f5e8d7]/45">
                      {t.createdBy(item.createdByName)}
                    </span>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      aria-label={t.editItem}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#f5e8d7]/55 hover:text-[#f5e8d7] transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.editItem}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      aria-label={t.deleteItem}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#f5e8d7]/55 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.deleteItem}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dashed "New item" button matching reference HTML */}
      <button
        type="button"
        onClick={onAdd}
        className={`btn-tap w-full min-h-[50px] py-3.5 px-4 rounded-2xl border-2 font-semibold text-sm flex items-center justify-center gap-2 transition-colors bg-[#1f1621]/35 ${meta.borderClass}`}
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{meta.addLabel}</span>
      </button>
    </div>
  );
}
