export type Language = 'pt' | 'en' | 'tl';

export type PlayerId = 'melissa' | 'samuel';

export type ItemCategory = 'challenge' | 'reward' | 'penalty';

export type ChallengeFrequency = 'anytime' | 'daily' | 'weekly' | 'monthly';

export type TabId = 'scoreboard' | 'challenges' | 'rewards' | 'penalties' | 'history';

export type SyncStatus = 'connecting' | 'synced' | 'saving' | 'offline' | 'error';

export interface LocalizedText {
  pt: string;
  en: string;
  tl: string;
}

export interface GameItem {
  id: string;
  category: ItemCategory;
  emoji: string;
  title: LocalizedText;
  description: LocalizedText;
  points: number;
  losePoints: number;
  frequency: ChallengeFrequency;
  paid: boolean;
  createdBy: string;
  createdByName: string;
  createdAt: number;
  updatedAt: number;
}

export type HistoryActionType =
  | 'challenge_awarded'
  | 'reward_redeemed'
  | 'penalty_applied'
  | 'item_added'
  | 'item_edited'
  | 'item_deleted'
  | 'reward_paid_toggled'
  | 'undo'
  | 'reset_scores'
  | 'reset_all';

export interface HistoryEntry {
  id: string;
  type: HistoryActionType;
  actorId: PlayerId;
  actorName: string;
  actorEmail: string;
  targetPlayer: PlayerId | null;
  delta: number | null;
  secondaryPlayer: PlayerId | null;
  secondaryDelta: number | null;
  category: ItemCategory | null;
  itemTitle: LocalizedText | null;
  note: string | null;
  timestamp: number;
}

export interface UndoSnapshot {
  actionType: HistoryActionType;
  scores: Record<PlayerId, number>;
  restoredItem?: GameItem | null;
  removedItemId?: string | null;
  removedItemCategory?: ItemCategory | null;
  descriptionTitle?: LocalizedText | null;
  targetPlayer?: PlayerId | null;
  delta?: number | null;
  secondaryPlayer?: PlayerId | null;
  secondaryDelta?: number | null;
  createdAt: number;
}

export interface GameStateDoc {
  scores: Record<PlayerId, number>;
  lastUndo: UndoSnapshot | null;
  updatedAt: number;
  updatedBy: string;
  updatedByName: string;
}

export interface AuthUserProfile {
  uid: string;
  playerId: PlayerId;
  name: string;
  email: string;
}

export interface ToastMessage {
  id: string;
  kind: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
