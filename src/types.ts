export interface DominoTile {
  id: string;
  top: number;
  bottom: number;
}

export type CategoryKey =
  | 'free_space'
  | 'one_double'
  | 'pair'
  | 'two_pair'
  | 'three_kind'
  | 'evens'
  | 'odds'
  | 'large_straight'
  | 'three_pair'
  | 'four_blanks'
  | 'five_bones'
  | 'so_close'
  | 'bonejack';

export type TierId = 1 | 2 | 3 | 4 | 5;

export interface CategoryDef {
  key: CategoryKey;
  name: string;
  tier: TierId;
  multiplier: number;
  description: string;
  example: string;
  bonusInfo?: string;
}

export interface ScorecardSlot {
  key: CategoryKey;
  status: 'open' | 'scored' | 'blocked';
  lockedTile: DominoTile | null; // For standard single-tile slots
  bonejackStack: DominoTile[];    // For Bonejack multi-tile stack slot
  isBlocked: boolean;
}

export type GamePhase =
  | 'idle'               // Ready to start or start of a round
  | 'drawing'            // Drawing tiles in current round
  | 'scoring_selection'  // Stop at <=21, choosing category and tile to lock
  | 'busted_selection'   // Busted at >=22, choosing tile and category to block
  | 'discard_selection'  // User has double, picking tiles to discard
  | 'game_over';         // All 11 slots covered/closed

export interface GameStats {
  gamesPlayed: number;
  highestScore: number;
  totalBonejacks: number;
  winsCount: number; // Score >= 150
  lastScore: number;
  history: Array<{
    date: string;
    score: number;
    bonejacks: number;
    rank: string;
  }>;
}

export interface ParRank {
  title: string;
  minScore: number;
  color: string;
  description: string;
}
