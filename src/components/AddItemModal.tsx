import { useState, type FormEvent } from 'react';
import { X, Check, Loader2 } from 'lucide-react';
import type { ChallengeFrequency, GameItem, ItemCategory, Language, LocalizedText } from '../types';
import type { Translations } from '../i18n/translations';
import type { SaveItemInput } from '../hooks/useGameData';

interface AddItemModalProps {
  category: ItemCategory;
  editingItem?: GameItem | null;
  t: Translations;
  onClose: () => void;
  onSave: (payload: SaveItemInput, existing?: GameItem | null) => Promise<boolean>;
}

const DEFAULT_EMOJI: Record<ItemCategory, string> = {
  challenge: '🏆',
  reward: '🎁',
  penalty: '⚠️',
};

const LANG_FIELDS: {
  code: Language;
  labelKey: 'langPt' | 'langEn' | 'langTl';
  titlePhKey: 'titlePlaceholderPt' | 'titlePlaceholderEn' | 'titlePlaceholderTl';
  descPhKey: 'descPlaceholderPt' | 'descPlaceholderEn' | 'descPlaceholderTl';
}[] = [
  { code: 'pt', labelKey: 'langPt', titlePhKey: 'titlePlaceholderPt', descPhKey: 'descPlaceholderPt' },
  { code: 'en', labelKey: 'langEn', titlePhKey: 'titlePlaceholderEn', descPhKey: 'descPlaceholderEn' },
  { code: 'tl', labelKey: 'langTl', titlePhKey: 'titlePlaceholderTl', descPhKey: 'descPlaceholderTl' },
];

const FREQ_OPTIONS: ChallengeFrequency[] = ['anytime', 'daily', 'weekly', 'monthly'];

export function AddItemModal({
  category,
  editingItem = null,
  t,
  onClose,
  onSave,
}: AddItemModalProps) {
  const [emoji, setEmoji] = useState(editingItem?.emoji ?? DEFAULT_EMOJI[category]);
  const [points, setPoints] = useState(String(editingItem?.points ?? 10));
  const [losePoints, setLosePoints] = useState(String(editingItem?.losePoints ?? 0));
  const [frequency, setFrequency] = useState<ChallengeFrequency>(
    editingItem?.frequency ?? 'weekly'
  );
  const [title, setTitle] = useState<LocalizedText>({
    pt: editingItem?.title.pt ?? '',
    en: editingItem?.title.en ?? '',
    tl: editingItem?.title.tl ?? '',
  });
  const [description, setDescription] = useState<LocalizedText>({
    pt: editingItem?.description.pt ?? '',
    en: editingItem?.description.en ?? '',
    tl: editingItem?.description.tl ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const heading = editingItem
    ? category === 'challenge'
      ? t.editChallengeTitle
      : category === 'reward'
        ? t.editRewardTitle
        : t.editPenaltyTitle
    : category === 'challenge'
      ? t.newChallengeTitle
      : category === 'reward'
        ? t.newRewardTitle
        : t.newPenaltyTitle;

  const accentBtn =
    category === 'penalty'
      ? 'bg-rose-500 hover:bg-rose-400 text-white'
      : 'bg-[#f5e8d7] hover:bg-[#efe0cb] text-[#2c2320]';

  const titlesComplete =
    title.pt.trim().length > 0 && title.en.trim().length > 0 && title.tl.trim().length > 0;
  const anyDesc =
    description.pt.trim().length > 0 ||
    description.en.trim().length > 0 ||
    description.tl.trim().length > 0;
  const descsValid =
    !anyDesc ||
    (description.pt.trim().length > 0 &&
      description.en.trim().length > 0 &&
      description.tl.trim().length > 0);

  const parsedPoints = Number(points);
  const pointsValid = Number.isInteger(parsedPoints) && parsedPoints >= 1 && parsedPoints <= 10000;
  const parsedLose = Number(losePoints);
  const loseValid =
    category !== 'challenge' ||
    (Number.isInteger(parsedLose) && parsedLose >= 0 && parsedLose <= 10000);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pointsValid) {
      setError(t.pointsInvalidError);
      return;
    }
    if (!loseValid) {
      setError(t.losePointsInvalidError);
      return;
    }
    if (!titlesComplete) {
      setError(t.allLanguagesRequiredError);
      return;
    }
    if (!descsValid) {
      setError(t.allDescriptionsRequiredError);
      return;
    }

    setSaving(true);
    const ok = await onSave(
      {
        category,
        emoji: emoji.trim() || DEFAULT_EMOJI[category],
        title: {
          pt: title.pt.trim(),
          en: title.en.trim(),
          tl: title.tl.trim(),
        },
        description: {
          pt: description.pt.trim(),
          en: description.en.trim(),
          tl: description.tl.trim(),
        },
        points: parsedPoints,
        losePoints: category === 'challenge' ? parsedLose : 0,
        frequency: category === 'challenge' ? frequency : 'anytime',
      },
      editingItem
    );
    setSaving(false);

    if (ok) {
      onClose();
    } else {
      setError(t.toastWriteError);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="animate-surface-in w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#2a1f2d] border border-white/15 shadow-2xl">
        <div className="sm:hidden flex justify-center pt-3">
          <div className="h-1 w-10 rounded-full bg-white/25" aria-hidden="true" />
        </div>

        <div className="sticky top-0 z-10 bg-[#2a1f2d] px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <h2
            id="add-item-modal-title"
            className="font-display text-xl font-bold text-[#f5e8d7]"
          >
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label={t.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#f5e8d7]/65 hover:bg-white/10 hover:text-[#f5e8d7] transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <p className="text-xs text-[#f5e8d7]/65 leading-relaxed">
            {t.descriptionRequiredAllNotice}
          </p>

          {/* Emoji + Points row */}
          <div className="grid grid-cols-[72px_1fr] gap-3">
            <div>
              <label htmlFor="item-emoji" className="block text-xs font-semibold text-[#f5e8d7]/80 mb-1.5">
                {t.emojiLabel}
              </label>
              <input
                id="item-emoji"
                type="text"
                maxLength={8}
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full min-h-[46px] text-center text-xl rounded-xl border border-white/15 bg-[#1f1621]/80 px-2 text-[#f5e8d7] focus:border-[#f9a8c3] focus:outline-none"
              />
            </div>

            <div className={category === 'challenge' ? 'grid grid-cols-2 gap-2.5' : ''}>
              <div>
                <label htmlFor="item-points" className="block text-xs font-semibold text-[#f5e8d7]/80 mb-1.5">
                  {category === 'challenge' ? t.winPointsLabel : t.pointsLabel}
                </label>
                <input
                  id="item-points"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10000}
                  step={1}
                  required
                  value={points}
                  onChange={(e) => {
                    setPoints(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full min-h-[46px] rounded-xl border border-white/15 bg-[#1f1621]/80 px-3.5 font-display text-lg font-bold tabular-nums text-[#f5e8d7] focus:border-[#f9a8c3] focus:outline-none"
                />
              </div>

              {category === 'challenge' && (
                <div>
                  <label htmlFor="item-lose-points" className="block text-xs font-semibold text-[#f5e8d7]/80 mb-1.5">
                    {t.losePointsLabel}
                  </label>
                  <input
                    id="item-lose-points"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={10000}
                    step={1}
                    value={losePoints}
                    onChange={(e) => {
                      setLosePoints(e.target.value);
                      if (error) setError(null);
                    }}
                    title={t.losePointsHint}
                    className="w-full min-h-[46px] rounded-xl border border-white/15 bg-[#1f1621]/80 px-3.5 font-display text-lg font-bold tabular-nums text-[#f5e8d7] focus:border-[#f9a8c3] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Challenge frequency selector */}
          {category === 'challenge' && (
            <div>
              <span className="block text-xs font-semibold text-[#f5e8d7]/80 mb-1.5">
                {t.frequencyLabel}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {FREQ_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFrequency(opt)}
                    aria-pressed={frequency === opt}
                    className={`min-h-[38px] rounded-xl text-xs font-semibold transition-all ${
                      frequency === opt
                        ? 'bg-[#f5e8d7] text-[#2c2320] font-bold'
                        : 'bg-[#1f1621]/70 border border-white/10 text-[#f5e8d7]/70 hover:text-[#f5e8d7]'
                    }`}
                  >
                    {t.freqLabels[opt]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* All 3 required language boxes */}
          <div className="space-y-3">
            {LANG_FIELDS.map((lf) => {
              const titleDone = title[lf.code].trim().length > 0;
              const descMissing = anyDesc && description[lf.code].trim().length === 0;
              return (
                <div
                  key={lf.code}
                  className="rounded-2xl border border-white/10 bg-[#1f1621]/55 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#f5e8d7]">{t[lf.labelKey]}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        titleDone && !descMissing ? 'text-emerald-300' : 'text-[#f5e8d7]/50'
                      }`}
                    >
                      {titleDone && !descMissing ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.completedTag}</span>
                        </>
                      ) : (
                        <span>{descMissing ? t.missingFields : t.requiredTag}</span>
                      )}
                    </span>
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={title[lf.code]}
                    onChange={(e) => {
                      setTitle((prev) => ({ ...prev, [lf.code]: e.target.value }));
                      if (error) setError(null);
                    }}
                    placeholder={t[lf.titlePhKey]}
                    aria-label={`${t.titleLabel} (${t[lf.labelKey]})`}
                    className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#261b29] px-3 text-sm text-[#f5e8d7] placeholder:text-[#f5e8d7]/35 focus:border-[#f9a8c3] focus:outline-none"
                  />

                  <input
                    type="text"
                    maxLength={240}
                    value={description[lf.code]}
                    onChange={(e) => {
                      setDescription((prev) => ({ ...prev, [lf.code]: e.target.value }));
                      if (error) setError(null);
                    }}
                    placeholder={t[lf.descPhKey]}
                    aria-label={`${t.descriptionOptionalLabel} (${t[lf.labelKey]})`}
                    className={`w-full min-h-[40px] rounded-xl border bg-[#261b29] px-3 text-xs sm:text-sm text-[#f5e8d7] placeholder:text-[#f5e8d7]/30 focus:border-[#f9a8c3] focus:outline-none ${
                      descMissing ? 'border-rose-400/70' : 'border-white/10'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-100"
            >
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1 pb-safe">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn-tap flex-1 min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 px-4 text-sm font-semibold text-[#f5e8d7]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`btn-tap flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold disabled:opacity-60 ${accentBtn}`}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.savingItem}</span>
                </>
              ) : (
                <span>{t.saveItem}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
