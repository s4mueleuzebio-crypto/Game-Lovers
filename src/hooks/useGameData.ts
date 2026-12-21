import { useEffect, useState, useCallback, useRef } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, testFirestoreConnection } from '../lib/firebase';
import { buildFirestoreErrorInfo, OperationType } from '../lib/firestoreErrors';
import type {
  AuthUserProfile,
  ChallengeFrequency,
  GameItem,
  GameStateDoc,
  HistoryActionType,
  HistoryEntry,
  ItemCategory,
  Language,
  LocalizedText,
  PlayerId,
  SyncStatus,
  UndoSnapshot,
} from '../types';

const CATEGORY_COLLECTION: Record<ItemCategory, string> = {
  challenge: 'challenges',
  reward: 'rewards',
  penalty: 'penalties',
};

const DEFAULT_EMOJI: Record<ItemCategory, string> = {
  challenge: '🏆',
  reward: '🎁',
  penalty: '⚠️',
};

const EMPTY_SCORES: Record<PlayerId, number> = {
  melissa: 0,
  samuel: 0,
};

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`;
}

function normalizeItem(id: string, category: ItemCategory, raw: Partial<GameItem>): GameItem {
  const freq =
    raw.frequency === 'daily' ||
    raw.frequency === 'weekly' ||
    raw.frequency === 'monthly' ||
    raw.frequency === 'anytime'
      ? raw.frequency
      : 'anytime';

  return {
    id,
    category,
    emoji: typeof raw.emoji === 'string' && raw.emoji.trim() ? raw.emoji.trim() : DEFAULT_EMOJI[category],
    title: {
      pt: raw.title?.pt ?? '',
      en: raw.title?.en ?? '',
      tl: raw.title?.tl ?? '',
    },
    description: {
      pt: raw.description?.pt ?? '',
      en: raw.description?.en ?? '',
      tl: raw.description?.tl ?? '',
    },
    points: typeof raw.points === 'number' ? raw.points : 1,
    losePoints: typeof raw.losePoints === 'number' && raw.losePoints >= 0 ? raw.losePoints : 0,
    frequency: freq,
    paid: Boolean(raw.paid),
    createdBy: raw.createdBy ?? '',
    createdByName: raw.createdByName ?? '',
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  };
}

export interface SaveItemInput {
  category: ItemCategory;
  emoji: string;
  title: LocalizedText;
  description: LocalizedText;
  points: number;
  losePoints: number;
  frequency: ChallengeFrequency;
}

export interface UseGameDataResult {
  scores: Record<PlayerId, number>;
  lastUndo: UndoSnapshot | null;
  challenges: GameItem[];
  rewards: GameItem[];
  penalties: GameItem[];
  history: HistoryEntry[];
  syncStatus: SyncStatus;
  loadingData: boolean;
  firestoreError: string | null;
  retrySync: () => void;
  addItem: (params: SaveItemInput) => Promise<boolean>;
  updateItem: (existing: GameItem, params: SaveItemInput) => Promise<boolean>;
  deleteItem: (item: GameItem) => Promise<boolean>;
  toggleRewardPaid: (item: GameItem) => Promise<boolean>;
  applyItemScore: (item: GameItem, targetPlayer: PlayerId) => Promise<boolean>;
  undoLastAction: () => Promise<boolean>;
  resetGame: (mode: 'scores' | 'all') => Promise<boolean>;
  syncPreferredLanguage: (lang: Language) => void;
}

export function useGameData(
  user: AuthUserProfile | null,
  preferredLang: Language
): UseGameDataResult {
  const [scores, setScores] = useState<Record<PlayerId, number>>(EMPTY_SCORES);
  const [lastUndo, setLastUndo] = useState<UndoSnapshot | null>(null);
  const [challenges, setChallenges] = useState<GameItem[]>([]);
  const [rewards, setRewards] = useState<GameItem[]>([]);
  const [penalties, setPenalties] = useState<GameItem[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSaving, setIsSaving] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [hasInitialSnap, setHasInitialSnap] = useState(false);
  const [retryCounter, setRetryCounter] = useState(0);

  const loadedFlagsRef = useRef({
    state: false,
    challenges: false,
    rewards: false,
    penalties: false,
    history: false,
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const playerRef = doc(db, 'players', user.uid);
    const now = Date.now();
    setDoc(
      playerRef,
      {
        uid: user.uid,
        name: user.name,
        email: user.email,
        preferredLang,
        lastSeenAt: now,
        updatedAt: now,
      },
      { merge: true }
    ).catch((err) => {
      console.warn(
        'Could not update player profile:',
        JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, `players/${user.uid}`))
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const syncPreferredLanguage = useCallback(
    (lang: Language) => {
      if (!user) return;
      const playerRef = doc(db, 'players', user.uid);
      const now = Date.now();
      setDoc(
        playerRef,
        {
          uid: user.uid,
          name: user.name,
          email: user.email,
          preferredLang: lang,
          lastSeenAt: now,
          updatedAt: now,
        },
        { merge: true }
      ).catch(() => {});
    },
    [user]
  );

  useEffect(() => {
    if (!user) {
      setScores(EMPTY_SCORES);
      setLastUndo(null);
      setChallenges([]);
      setRewards([]);
      setPenalties([]);
      setHistory([]);
      setLoadingData(false);
      setHasInitialSnap(false);
      setFirestoreError(null);
      return;
    }

    setLoadingData(true);
    setHasInitialSnap(false);
    setFirestoreError(null);
    loadedFlagsRef.current = {
      state: false,
      challenges: false,
      rewards: false,
      penalties: false,
      history: false,
    };

    testFirestoreConnection().then((ok) => {
      if (!ok) setIsOnline(false);
    });

    const markLoaded = (key: keyof typeof loadedFlagsRef.current) => {
      loadedFlagsRef.current[key] = true;
      const all = loadedFlagsRef.current;
      if (all.state && all.challenges && all.rewards && all.penalties && all.history) {
        setHasInitialSnap(true);
        setLoadingData(false);
      }
    };

    const handleListenerError = (err: unknown, op: OperationType, path: string) => {
      const info = buildFirestoreErrorInfo(err, op, path);
      console.error('Firestore Error:', JSON.stringify(info));
      setFirestoreError(info.error);
      setLoadingData(false);
    };

    const unsubs: Unsubscribe[] = [];

    unsubs.push(
      onSnapshot(
        doc(db, 'game', 'state'),
        { includeMetadataChanges: true },
        (snap) => {
          setHasPendingWrites(snap.metadata.hasPendingWrites);
          if (snap.exists()) {
            const data = snap.data() as Partial<GameStateDoc>;
            setScores({
              melissa: typeof data.scores?.melissa === 'number' ? data.scores.melissa : 0,
              samuel: typeof data.scores?.samuel === 'number' ? data.scores.samuel : 0,
            });
            setLastUndo(data.lastUndo ?? null);
          } else {
            setScores(EMPTY_SCORES);
            setLastUndo(null);
          }
          setFirestoreError(null);
          markLoaded('state');
        },
        (err) => handleListenerError(err, OperationType.GET, 'game/state')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'challenges'), orderBy('createdAt', 'desc'), limit(100)),
        (snap) => {
          setChallenges(
            snap.docs.map((d) => normalizeItem(d.id, 'challenge', d.data() as Partial<GameItem>))
          );
          markLoaded('challenges');
        },
        (err) => handleListenerError(err, OperationType.LIST, 'challenges')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'rewards'), orderBy('createdAt', 'desc'), limit(100)),
        (snap) => {
          setRewards(
            snap.docs.map((d) => normalizeItem(d.id, 'reward', d.data() as Partial<GameItem>))
          );
          markLoaded('rewards');
        },
        (err) => handleListenerError(err, OperationType.LIST, 'rewards')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'penalties'), orderBy('createdAt', 'desc'), limit(100)),
        (snap) => {
          setPenalties(
            snap.docs.map((d) => normalizeItem(d.id, 'penalty', d.data() as Partial<GameItem>))
          );
          markLoaded('penalties');
        },
        (err) => handleListenerError(err, OperationType.LIST, 'penalties')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'history'), orderBy('timestamp', 'desc'), limit(200)),
        (snap) => {
          setHistory(
            snap.docs.map((d) => {
              const raw = d.data() as Partial<HistoryEntry>;
              return {
                id: d.id,
                type: raw.type ?? 'item_added',
                actorId: raw.actorId ?? 'samuel',
                actorName: raw.actorName ?? '',
                actorEmail: raw.actorEmail ?? '',
                targetPlayer: raw.targetPlayer ?? null,
                delta: typeof raw.delta === 'number' ? raw.delta : null,
                secondaryPlayer: raw.secondaryPlayer ?? null,
                secondaryDelta: typeof raw.secondaryDelta === 'number' ? raw.secondaryDelta : null,
                category: raw.category ?? null,
                itemTitle: raw.itemTitle ?? null,
                note: raw.note ?? null,
                timestamp: typeof raw.timestamp === 'number' ? raw.timestamp : Date.now(),
              };
            })
          );
          markLoaded('history');
        },
        (err) => handleListenerError(err, OperationType.LIST, 'history')
      )
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [user, retryCounter]);

  const retrySync = useCallback(() => {
    setRetryCounter((c) => c + 1);
  }, []);

  const syncStatus: SyncStatus = !isOnline
    ? 'offline'
    : firestoreError
      ? 'error'
      : isSaving || hasPendingWrites
        ? 'saving'
        : !hasInitialSnap
          ? 'connecting'
          : 'synced';

  const buildHistoryPayload = useCallback(
    (params: {
      type: HistoryActionType;
      targetPlayer?: PlayerId | null;
      delta?: number | null;
      secondaryPlayer?: PlayerId | null;
      secondaryDelta?: number | null;
      category?: ItemCategory | null;
      itemTitle?: LocalizedText | null;
      note?: string | null;
    }): Omit<HistoryEntry, 'id'> => {
      if (!user) throw new Error('No authenticated user');
      return {
        type: params.type,
        actorId: user.playerId,
        actorName: user.name,
        actorEmail: user.email,
        targetPlayer: params.targetPlayer ?? null,
        delta: params.delta ?? null,
        secondaryPlayer: params.secondaryPlayer ?? null,
        secondaryDelta: params.secondaryDelta ?? null,
        category: params.category ?? null,
        itemTitle: params.itemTitle ?? null,
        note: params.note ?? null,
        timestamp: Date.now(),
      };
    },
    [user]
  );

  const addItem = useCallback(
    async (params: SaveItemInput): Promise<boolean> => {
      if (!user) return false;
      const now = Date.now();
      const itemId = makeId(params.category.slice(0, 3));
      const colName = CATEGORY_COLLECTION[params.category];
      const historyId = makeId('his');

      const newItem: Omit<GameItem, 'id'> = {
        category: params.category,
        emoji: params.emoji.trim().slice(0, 16) || DEFAULT_EMOJI[params.category],
        title: {
          pt: params.title.pt.trim(),
          en: params.title.en.trim(),
          tl: params.title.tl.trim(),
        },
        description: {
          pt: params.description.pt.trim(),
          en: params.description.en.trim(),
          tl: params.description.tl.trim(),
        },
        points: Math.round(params.points),
        losePoints: params.category === 'challenge' ? Math.max(0, Math.round(params.losePoints)) : 0,
        frequency: params.category === 'challenge' ? params.frequency : 'anytime',
        paid: false,
        createdBy: user.email,
        createdByName: user.name,
        createdAt: now,
        updatedAt: now,
      };

      const undo: UndoSnapshot = {
        actionType: 'item_added',
        scores: { ...scores },
        removedItemId: itemId,
        removedItemCategory: params.category,
        descriptionTitle: newItem.title,
        targetPlayer: null,
        delta: null,
        secondaryPlayer: null,
        secondaryDelta: null,
        createdAt: now,
      };

      setIsSaving(true);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, colName, itemId), newItem);
        batch.set(doc(db, 'game', 'state'), {
          scores: { ...scores },
          lastUndo: undo,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        batch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: 'item_added',
            category: params.category,
            itemTitle: newItem.title,
          })
        );
        await batch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, `${colName}/${itemId}`))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, scores, buildHistoryPayload]
  );

  const updateItem = useCallback(
    async (existing: GameItem, params: SaveItemInput): Promise<boolean> => {
      if (!user) return false;
      const now = Date.now();
      const colName = CATEGORY_COLLECTION[existing.category];
      const historyId = makeId('his');

      const nextDoc: Omit<GameItem, 'id'> = {
        category: existing.category,
        emoji: params.emoji.trim().slice(0, 16) || DEFAULT_EMOJI[existing.category],
        title: {
          pt: params.title.pt.trim(),
          en: params.title.en.trim(),
          tl: params.title.tl.trim(),
        },
        description: {
          pt: params.description.pt.trim(),
          en: params.description.en.trim(),
          tl: params.description.tl.trim(),
        },
        points: Math.round(params.points),
        losePoints: existing.category === 'challenge' ? Math.max(0, Math.round(params.losePoints)) : 0,
        frequency: existing.category === 'challenge' ? params.frequency : 'anytime',
        paid: existing.paid,
        createdBy: existing.createdBy,
        createdByName: existing.createdByName,
        createdAt: existing.createdAt,
        updatedAt: now,
      };

      const undo: UndoSnapshot = {
        actionType: 'item_edited',
        scores: { ...scores },
        restoredItem: existing,
        descriptionTitle: nextDoc.title,
        targetPlayer: null,
        delta: null,
        secondaryPlayer: null,
        secondaryDelta: null,
        createdAt: now,
      };

      setIsSaving(true);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, colName, existing.id), nextDoc);
        batch.set(doc(db, 'game', 'state'), {
          scores: { ...scores },
          lastUndo: undo,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        batch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: 'item_edited',
            category: existing.category,
            itemTitle: nextDoc.title,
          })
        );
        await batch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `${colName}/${existing.id}`))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, scores, buildHistoryPayload]
  );

  const toggleRewardPaid = useCallback(
    async (item: GameItem): Promise<boolean> => {
      if (!user || item.category !== 'reward') return false;
      const now = Date.now();
      const historyId = makeId('his');
      const nextPaid = !item.paid;
      const { id, ...rest } = item;

      const undo: UndoSnapshot = {
        actionType: 'reward_paid_toggled',
        scores: { ...scores },
        restoredItem: item,
        descriptionTitle: item.title,
        targetPlayer: null,
        delta: null,
        secondaryPlayer: null,
        secondaryDelta: null,
        createdAt: now,
      };

      setIsSaving(true);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'rewards', id), {
          ...rest,
          paid: nextPaid,
          updatedAt: now,
        });
        batch.set(doc(db, 'game', 'state'), {
          scores: { ...scores },
          lastUndo: undo,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        batch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: 'reward_paid_toggled',
            category: 'reward',
            itemTitle: item.title,
            note: nextPaid ? 'paid' : 'unpaid',
          })
        );
        await batch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `rewards/${id}`))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, scores, buildHistoryPayload]
  );

  const deleteItem = useCallback(
    async (item: GameItem): Promise<boolean> => {
      if (!user) return false;
      const now = Date.now();
      const colName = CATEGORY_COLLECTION[item.category];
      const historyId = makeId('his');

      const undo: UndoSnapshot = {
        actionType: 'item_deleted',
        scores: { ...scores },
        restoredItem: item,
        descriptionTitle: item.title,
        targetPlayer: null,
        delta: null,
        secondaryPlayer: null,
        secondaryDelta: null,
        createdAt: now,
      };

      setIsSaving(true);
      try {
        const batch = writeBatch(db);
        batch.delete(doc(db, colName, item.id));
        batch.set(doc(db, 'game', 'state'), {
          scores: { ...scores },
          lastUndo: undo,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        batch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: 'item_deleted',
            category: item.category,
            itemTitle: item.title,
          })
        );
        await batch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.DELETE, `${colName}/${item.id}`))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, scores, buildHistoryPayload]
  );

  const applyItemScore = useCallback(
    async (item: GameItem, targetPlayer: PlayerId): Promise<boolean> => {
      if (!user) return false;
      const now = Date.now();
      const otherPlayer: PlayerId = targetPlayer === 'melissa' ? 'samuel' : 'melissa';
      const delta = item.category === 'challenge' ? item.points : -item.points;
      const secondaryDelta =
        item.category === 'challenge' && item.losePoints > 0 ? item.losePoints : null;
      const secondaryPlayer = secondaryDelta ? otherPlayer : null;

      const historyType: HistoryActionType =
        item.category === 'challenge'
          ? 'challenge_awarded'
          : item.category === 'reward'
            ? 'reward_redeemed'
            : 'penalty_applied';

      const prevScores = { ...scores };
      const nextScores: Record<PlayerId, number> = {
        ...scores,
        [targetPlayer]: scores[targetPlayer] + delta,
      };
      if (secondaryPlayer && secondaryDelta) {
        nextScores[secondaryPlayer] += secondaryDelta;
      }

      const undo: UndoSnapshot = {
        actionType: historyType,
        scores: prevScores,
        descriptionTitle: item.title,
        targetPlayer,
        delta,
        secondaryPlayer,
        secondaryDelta,
        createdAt: now,
      };

      const historyId = makeId('his');
      setIsSaving(true);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'game', 'state'), {
          scores: nextScores,
          lastUndo: undo,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        batch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: historyType,
            targetPlayer,
            delta,
            secondaryPlayer,
            secondaryDelta,
            category: item.category,
            itemTitle: item.title,
          })
        );
        await batch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, 'game/state'))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, scores, buildHistoryPayload]
  );

  const undoLastAction = useCallback(async (): Promise<boolean> => {
    if (!user || !lastUndo) return false;
    const now = Date.now();
    const historyId = makeId('his');
    setIsSaving(true);
    try {
      const batch = writeBatch(db);
      if (
        lastUndo.actionType === 'item_added' &&
        lastUndo.removedItemId &&
        lastUndo.removedItemCategory
      ) {
        batch.delete(doc(db, CATEGORY_COLLECTION[lastUndo.removedItemCategory], lastUndo.removedItemId));
      } else if (
        (lastUndo.actionType === 'item_deleted' ||
          lastUndo.actionType === 'item_edited' ||
          lastUndo.actionType === 'reward_paid_toggled') &&
        lastUndo.restoredItem
      ) {
        const colName = CATEGORY_COLLECTION[lastUndo.restoredItem.category];
        const { id, ...rest } = lastUndo.restoredItem;
        batch.set(doc(db, colName, id), rest);
      }

      batch.set(doc(db, 'game', 'state'), {
        scores: {
          melissa: lastUndo.scores.melissa ?? 0,
          samuel: lastUndo.scores.samuel ?? 0,
        },
        lastUndo: null,
        updatedAt: now,
        updatedBy: user.email,
        updatedByName: user.name,
      });

      const invertedDelta = typeof lastUndo.delta === 'number' ? -lastUndo.delta : null;
      const invertedSecondary =
        typeof lastUndo.secondaryDelta === 'number' ? -lastUndo.secondaryDelta : null;
      batch.set(
        doc(db, 'history', historyId),
        buildHistoryPayload({
          type: 'undo',
          targetPlayer: lastUndo.targetPlayer ?? null,
          delta: invertedDelta,
          secondaryPlayer: lastUndo.secondaryPlayer ?? null,
          secondaryDelta: invertedSecondary,
          category: lastUndo.removedItemCategory ?? lastUndo.restoredItem?.category ?? null,
          itemTitle: lastUndo.descriptionTitle ?? null,
        })
      );

      await batch.commit();
      return true;
    } catch (err) {
      console.error(
        'Firestore Error:',
        JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, 'game/state'))
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [user, lastUndo, buildHistoryPayload]);

  const resetGame = useCallback(
    async (mode: 'scores' | 'all'): Promise<boolean> => {
      if (!user) return false;
      const now = Date.now();
      const historyId = makeId('his');
      setIsSaving(true);
      try {
        const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];
        if (mode === 'all') {
          challenges.forEach((item) => ops.push((b) => b.delete(doc(db, 'challenges', item.id))));
          rewards.forEach((item) => ops.push((b) => b.delete(doc(db, 'rewards', item.id))));
          penalties.forEach((item) => ops.push((b) => b.delete(doc(db, 'penalties', item.id))));
        }

        const CHUNK_SIZE = 400;
        for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
          const chunkBatch = writeBatch(db);
          ops.slice(i, i + CHUNK_SIZE).forEach((fn) => fn(chunkBatch));
          await chunkBatch.commit();
        }

        const stateBatch = writeBatch(db);
        stateBatch.set(doc(db, 'game', 'state'), {
          scores: { melissa: 0, samuel: 0 },
          lastUndo: null,
          updatedAt: now,
          updatedBy: user.email,
          updatedByName: user.name,
        });
        stateBatch.set(
          doc(db, 'history', historyId),
          buildHistoryPayload({
            type: mode === 'all' ? 'reset_all' : 'reset_scores',
            note: `M:${scores.melissa} → 0, S:${scores.samuel} → 0`,
          })
        );
        await stateBatch.commit();
        return true;
      } catch (err) {
        console.error(
          'Firestore Error:',
          JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, 'game/state'))
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [user, challenges, rewards, penalties, scores, buildHistoryPayload]
  );

  return {
    scores,
    lastUndo,
    challenges,
    rewards,
    penalties,
    history,
    syncStatus,
    loadingData,
    firestoreError,
    retrySync,
    addItem,
    updateItem,
    deleteItem,
    toggleRewardPaid,
    applyItemScore,
    undoLastAction,
    resetGame,
    syncPreferredLanguage,
  };
}
