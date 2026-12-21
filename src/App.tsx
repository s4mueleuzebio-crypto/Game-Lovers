import { useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  LayoutGrid,
  Trophy,
  Gift,
  AlertTriangle,
  History,
  LogOut,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { auth, resolveAuthorizedPlayer } from './lib/firebase';
import { TRANSLATIONS, getPlayerName } from './i18n/translations';
import { useGameData, type SaveItemInput } from './hooks/useGameData';
import { fireConfetti } from './utils/confetti';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { SyncIndicator } from './components/SyncIndicator';
import { LoginView } from './components/LoginView';
import { ScoreboardView } from './components/ScoreboardView';
import { ItemsView } from './components/ItemsView';
import { HistoryView } from './components/HistoryView';
import { AddItemModal } from './components/AddItemModal';
import { ConfirmModal, ResetGameModal } from './components/ConfirmModal';
import { ToastStack } from './components/ToastStack';
import type {
  AuthUserProfile,
  GameItem,
  ItemCategory,
  Language,
  PlayerId,
  TabId,
  ToastMessage,
} from './types';

const LANG_STORAGE_KEY = 'sm_points_lang';

function readStoredLanguage(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'pt' || raw === 'en' || raw === 'tl') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'pt';
}

export default function App() {
  const [language, setLanguage] = useState<Language>(readStoredLanguage);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('scoreboard');
  const [itemModal, setItemModal] = useState<{
    category: ItemCategory;
    editing: GameItem | null;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<GameItem | null>(null);
  const [pendingShortRedeem, setPendingShortRedeem] = useState<{
    item: GameItem;
    player: PlayerId;
  } | null>(null);
  const [showUndoConfirm, setShowUndoConfirm] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [popTarget, setPopTarget] = useState<PlayerId | 'both' | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const popTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[language];

  const triggerPop = useCallback((target: PlayerId | 'both') => {
    setPopTarget(target);
    if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setPopTarget(null), 380);
  }, []);

  const pushToast = useCallback((kind: ToastMessage['kind'], message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const game = useGameData(user, language);

  const handleLanguageChange = useCallback(
    (next: Language) => {
      setLanguage(next);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      if (user) {
        game.syncPreferredLanguage(next);
      }
    },
    [user, game]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const authorized = resolveAuthorizedPlayer(fbUser.email);
      if (!authorized) {
        const deniedEmail = fbUser.email ?? 'unknown';
        setUser(null);
        setUnauthorizedEmail(deniedEmail);
        try {
          await signOut(auth);
        } catch {
          // Best-effort sign-out
        }
        setAuthReady(true);
        return;
      }

      setUnauthorizedEmail(null);
      setUser({
        uid: fbUser.uid,
        playerId: authorized.id,
        name: authorized.name,
        email: authorized.email,
      });
      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveTab('scoreboard');
      pushToast('info', t.toastSignedOut);
    } catch {
      pushToast('error', t.genericAuthError);
    }
  };

  const handleSaveItem = async (
    payload: SaveItemInput,
    existing?: GameItem | null
  ): Promise<boolean> => {
    if (existing) {
      const ok = await game.updateItem(existing, payload);
      if (ok) pushToast('success', t.toastItemEdited);
      return ok;
    }
    const ok = await game.addItem(payload);
    if (ok) pushToast('success', t.toastItemAdded);
    return ok;
  };

  const handleTogglePaid = async (item: GameItem) => {
    const ok = await game.toggleRewardPaid(item);
    if (!ok) {
      pushToast('error', t.toastWriteError);
      return;
    }
    pushToast('success', !item.paid ? t.toastRewardPaid : t.toastRewardUnpaid);
  };

  const handleApplyItem = async (item: GameItem, player: PlayerId) => {
    if (item.category === 'reward' && game.scores[player] < item.points) {
      setPendingShortRedeem({ item, player });
      return;
    }

    const ok = await game.applyItemScore(item, player);
    if (!ok) {
      pushToast('error', t.toastWriteError);
      return;
    }

    const targetName = getPlayerName(player);
    const otherPlayer: PlayerId = player === 'melissa' ? 'samuel' : 'melissa';
    if (item.category === 'challenge') {
      fireConfetti(confettiRef.current);
      triggerPop(item.losePoints > 0 ? 'both' : player);
      pushToast(
        'success',
        t.toastPointsAwarded(
          targetName,
          item.points,
          item.losePoints > 0 ? getPlayerName(otherPlayer) : undefined,
          item.losePoints > 0 ? item.losePoints : undefined
        )
      );
    } else if (item.category === 'reward') {
      fireConfetti(confettiRef.current);
      triggerPop(player);
      pushToast('info', t.toastRewardRedeemed(targetName, item.points));
    } else {
      triggerPop(player);
      pushToast('warning', t.toastPenaltyApplied(targetName, item.points));
    }
  };

  const handleConfirmShortRedeem = async () => {
    if (!pendingShortRedeem) return;
    const { item, player } = pendingShortRedeem;
    setPendingShortRedeem(null);
    const ok = await game.applyItemScore(item, player);
    if (ok) {
      fireConfetti(confettiRef.current);
      triggerPop(player);
      pushToast('info', t.toastRewardRedeemed(getPlayerName(player), item.points));
    } else {
      pushToast('error', t.toastWriteError);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    const ok = await game.deleteItem(target);
    if (ok) {
      pushToast('success', t.toastItemDeleted);
    } else {
      pushToast('error', t.toastWriteError);
    }
  };

  const handleConfirmUndo = async () => {
    setShowUndoConfirm(false);
    if (!game.lastUndo) {
      pushToast('info', t.toastUndoUnavailable);
      return;
    }
    const ok = await game.undoLastAction();
    if (ok) {
      pushToast('success', t.toastUndoDone);
    } else {
      pushToast('error', t.toastWriteError);
    }
  };

  const handleConfirmReset = async (mode: 'scores' | 'all') => {
    setShowResetModal(false);
    const ok = await game.resetGame(mode);
    if (ok) {
      pushToast('success', t.toastResetDone);
    } else {
      pushToast('error', t.toastWriteError);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#f5e8d7]/75">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{t.loadingApp}</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginView
          language={language}
          onLanguageChange={handleLanguageChange}
          t={t}
          unauthorizedEmail={unauthorizedEmail}
          onClearUnauthorized={() => setUnauthorizedEmail(null)}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} dismissLabel={t.dismiss} />
      </>
    );
  }

  const tabs: { id: TabId; label: string; Icon: typeof LayoutGrid }[] = [
    { id: 'scoreboard', label: t.tabScoreboard, Icon: LayoutGrid },
    { id: 'challenges', label: t.tabChallenges, Icon: Trophy },
    { id: 'rewards', label: t.tabRewards, Icon: Gift },
    { id: 'penalties', label: t.tabPenalties, Icon: AlertTriangle },
    { id: 'history', label: t.tabHistory, Icon: History },
  ];

  const deleteTitle = pendingDelete
    ? pendingDelete.title[language] || pendingDelete.title.en || pendingDelete.title.pt
    : '';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Confetti overlay canvas */}
      <canvas
        ref={confettiRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-[100]"
        aria-hidden="true"
      />

      {/* Sticky top bar */}
      <header className="sticky top-0 z-30 bg-[#261b29]/90 backdrop-blur-md border-b border-white/[0.08] pt-safe">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#f5e8d7] whitespace-nowrap shrink-0">
              {t.appName}
            </span>
            <SyncIndicator status={game.syncStatus} t={t} />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher
              language={language}
              onChange={handleLanguageChange}
              ariaLabel={t.languageLabel}
              compact
            />

            <button
              type="button"
              onClick={handleSignOut}
              aria-label={t.signOut}
              title={`${t.signedInAs} ${user.name} — ${t.signOut}`}
              className="btn-tap inline-flex h-9 w-9 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-full text-[#f5e8d7]/70 hover:bg-white/10 hover:text-[#f5e8d7] transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
                {t.signOut}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop horizontal tab bar */}
      <nav aria-label="Sections" className="hidden md:block border-b border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-6 flex items-center gap-6">
          {tabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative inline-flex items-center gap-2 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#f5e8d7]' : 'text-[#f5e8d7]/55 hover:text-[#f5e8d7]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#f9a8c3] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-24 md:pb-12">
        {game.firestoreError && (
          <div
            role="alert"
            className="mb-5 rounded-2xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-rose-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{t.firestoreErrorBanner}</span>
            </div>
            <button
              type="button"
              onClick={game.retrySync}
              className="btn-tap inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 text-xs font-semibold text-[#f5e8d7] shrink-0 self-start sm:self-auto"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.retry}</span>
            </button>
          </div>
        )}

        {game.loadingData ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-sm text-[#f5e8d7]/65">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>{t.syncConnecting}…</span>
          </div>
        ) : activeTab === 'scoreboard' ? (
          <ScoreboardView
            scores={game.scores}
            popTarget={popTarget}
            challengesCount={game.challenges.length}
            rewardsCount={game.rewards.length}
            penaltiesCount={game.penalties.length}
            history={game.history}
            lastUndo={game.lastUndo}
            language={language}
            t={t}
            onNavigateTab={setActiveTab}
            onOpenAdd={(cat) => setItemModal({ category: cat, editing: null })}
            onRequestUndo={() => setShowUndoConfirm(true)}
            onRequestReset={() => setShowResetModal(true)}
          />
        ) : activeTab === 'challenges' ? (
          <ItemsView
            category="challenge"
            items={game.challenges}
            scores={game.scores}
            language={language}
            t={t}
            onAdd={() => setItemModal({ category: 'challenge', editing: null })}
            onEdit={(item) => setItemModal({ category: 'challenge', editing: item })}
            onApply={handleApplyItem}
            onTogglePaid={handleTogglePaid}
            onDelete={setPendingDelete}
          />
        ) : activeTab === 'rewards' ? (
          <ItemsView
            category="reward"
            items={game.rewards}
            scores={game.scores}
            language={language}
            t={t}
            onAdd={() => setItemModal({ category: 'reward', editing: null })}
            onEdit={(item) => setItemModal({ category: 'reward', editing: item })}
            onApply={handleApplyItem}
            onTogglePaid={handleTogglePaid}
            onDelete={setPendingDelete}
          />
        ) : activeTab === 'penalties' ? (
          <ItemsView
            category="penalty"
            items={game.penalties}
            scores={game.scores}
            language={language}
            t={t}
            onAdd={() => setItemModal({ category: 'penalty', editing: null })}
            onEdit={(item) => setItemModal({ category: 'penalty', editing: item })}
            onApply={handleApplyItem}
            onTogglePaid={handleTogglePaid}
            onDelete={setPendingDelete}
          />
        ) : (
          <HistoryView history={game.history} language={language} t={t} />
        )}
      </main>

      {/* Mobile fixed bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1f1621]/95 backdrop-blur-md border-t border-white/10 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {tabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center min-h-[48px] px-1 rounded-xl transition-colors ${
                  active ? 'text-[#f9a8c3]' : 'text-[#f5e8d7]/55'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span className="mt-1 text-[10px] font-semibold tracking-tight leading-none truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {itemModal && (
        <AddItemModal
          category={itemModal.category}
          editingItem={itemModal.editing}
          t={t}
          onClose={() => setItemModal(null)}
          onSave={handleSaveItem}
        />
      )}

      {pendingDelete && (
        <ConfirmModal
          title={t.confirmDeleteTitle}
          body={t.confirmDeleteBody(deleteTitle)}
          confirmLabel={t.confirmDeleteButton}
          cancelLabel={t.cancel}
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {pendingShortRedeem && (
        <ConfirmModal
          title={t.confirmRedeemShortTitle}
          body={t.confirmRedeemShortBody(
            getPlayerName(pendingShortRedeem.player),
            pendingShortRedeem.item.points,
            game.scores[pendingShortRedeem.player],
            game.scores[pendingShortRedeem.player] - pendingShortRedeem.item.points
          )}
          confirmLabel={t.confirmRedeemAnyway}
          cancelLabel={t.cancel}
          onConfirm={handleConfirmShortRedeem}
          onCancel={() => setPendingShortRedeem(null)}
        />
      )}

      {showUndoConfirm && (
        <ConfirmModal
          title={t.confirmUndoTitle}
          body={t.confirmUndoBody}
          confirmLabel={t.confirmUndoButton}
          cancelLabel={t.cancel}
          onConfirm={handleConfirmUndo}
          onCancel={() => setShowUndoConfirm(false)}
        />
      )}

      {showResetModal && (
        <ResetGameModal
          t={t}
          onConfirm={handleConfirmReset}
          onCancel={() => setShowResetModal(false)}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} dismissLabel={t.dismiss} />
    </div>
  );
}
