import { CategoryDef, CategoryKey, ParRank, TierId } from '../types';

export interface TierDef {
  id: TierId;
  name: string;
  multiplier: number;
  completionBonus: number;
  description: string;
  color: {
    headerText: string;
    multiplierBadge: string;
    borderAccent: string;
    bgGlow: string;
    rowBadge: string;
  };
}

export const TIERS: Record<TierId, TierDef> = {
  1: {
    id: 1,
    name: 'TIER 1',
    multiplier: 1,
    completionBonus: 10,
    description: 'Basic hand formations',
    color: {
      headerText: 'text-sky-400',
      multiplierBadge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      borderAccent: 'border-t-2 border-t-sky-500 border-stone-800',
      bgGlow: 'bg-gradient-to-r from-sky-950/30 via-transparent to-transparent',
      rowBadge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
  },
  2: {
    id: 2,
    name: 'TIER 2',
    multiplier: 2,
    completionBonus: 20,
    description: 'Intermediate matches & sets',
    color: {
      headerText: 'text-emerald-400',
      multiplierBadge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      borderAccent: 'border-t-2 border-t-emerald-500 border-stone-800',
      bgGlow: 'bg-gradient-to-r from-emerald-950/30 via-transparent to-transparent',
      rowBadge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
  },
  3: {
    id: 3,
    name: 'TIER 3',
    multiplier: 3,
    completionBonus: 30,
    description: 'Strict sets & long sequences',
    color: {
      headerText: 'text-violet-400',
      multiplierBadge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
      borderAccent: 'border-t-2 border-t-violet-500 border-stone-800',
      bgGlow: 'bg-gradient-to-r from-violet-950/30 via-transparent to-transparent',
      rowBadge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    },
  },
  4: {
    id: 4,
    name: 'TIER 4',
    multiplier: 4,
    completionBonus: 40,
    description: 'High-value combinations & blanks',
    color: {
      headerText: 'text-amber-400',
      multiplierBadge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      borderAccent: 'border-t-2 border-t-amber-500 border-stone-800',
      bgGlow: 'bg-gradient-to-r from-amber-950/30 via-transparent to-transparent',
      rowBadge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
  },
  5: {
    id: 5,
    name: 'TIER 5',
    multiplier: 5,
    completionBonus: 0,
    description: 'The Bonejack pinnacle (Stackable)',
    color: {
      headerText: 'text-rose-400',
      multiplierBadge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      borderAccent: 'border-t-2 border-t-rose-500 border-stone-800',
      bgGlow: 'bg-gradient-to-r from-rose-950/30 via-transparent to-transparent',
      rowBadge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    },
  },
};

export const CATEGORIES: CategoryDef[] = [
  // Tier 1
  {
    key: 'free_space',
    name: 'Free',
    tier: 1,
    multiplier: 1,
    description: 'Any valid draw (pip total ≤ 21). No requirements.',
    example: 'Any tile in hand',
  },
  {
    key: 'pair',
    name: 'Split Pair',
    tier: 1,
    multiplier: 1,
    description: 'Matching pips split across 2 different dominoes.',
    example: 'e.g. [3,1] and [3,5] (double alone does not count)',
  },
  {
    key: 'one_double',
    name: 'Double',
    tier: 1,
    multiplier: 1,
    description: 'At least one double tile in your hand.',
    example: 'e.g. [6,6], [3,3], or [0,0]',
  },

  // Tier 2
  {
    key: 'two_pair',
    name: '2 Pair',
    tier: 2,
    multiplier: 2,
    description: 'Two distinct sets of matching halves in pool.',
    example: 'e.g. two 2s and two 5s',
  },
  {
    key: 'three_kind',
    name: 'Split Triplet',
    tier: 2,
    multiplier: 2,
    description: 'Matching pips split across 3 different dominoes.',
    example: 'e.g. three dominoes sharing a matching pip',
  },
  {
    key: 'evens',
    name: 'Evens',
    tier: 2,
    multiplier: 2,
    description: 'Min 2 tiles drawn. EVERY half must be Even (0, 2, 4, 6). Blanks count as even!',
    example: 'e.g. [2,4] and [0,6] (all yellow/blank)',
  },

  // Tier 3
  {
    key: 'odds',
    name: 'Odds',
    tier: 3,
    multiplier: 3,
    description: 'Min 2 tiles drawn. EVERY half must be Odd (1, 3, 5). Zero/Blanks invalidate odds!',
    example: 'e.g. [1,3] and [3,5] (strict odds only)',
  },
  {
    key: 'three_pair',
    name: '3 Pair',
    tier: 3,
    multiplier: 3,
    description: 'Three distinct sets of matching halves.',
    example: 'e.g. two 1s, two 4s, and two 6s',
  },
  {
    key: 'large_straight',
    name: 'Large Straight',
    tier: 3,
    multiplier: 3,
    description: 'Five sequential numbers in halves.',
    example: 'e.g. 0-1-2-3-4 or 1-2-3-4-5',
  },

  // Tier 4
  {
    key: 'four_blanks',
    name: '4 Blanks',
    tier: 4,
    multiplier: 4,
    description: 'Four halves showing 0 in your drawn pool.',
    example: 'e.g. [0,0] and [0,2] & [0,5]',
  },
  {
    key: 'five_bones',
    name: '5 Bones',
    tier: 4,
    multiplier: 4,
    description: '5 tiles or more drawn in hand (pip total ≤ 21).',
    example: 'e.g. drawn 5 or more dominoes without busting',
  },
  {
    key: 'so_close',
    name: 'So Close',
    tier: 4,
    multiplier: 4,
    description: 'Active Pip Total equals EXACTLY 20.',
    example: 'Active Pip Total = 20',
  },

  // Tier 5
  {
    key: 'bonejack',
    name: 'Bonejack',
    tier: 5,
    multiplier: 5,
    description: 'Active Pip Total equals EXACTLY 21. Stackable! (Retains points if shut down).',
    example: 'Active Pip Total = 21',
  },
];

export const PAR_RANKS: ParRank[] = [
  {
    title: '500',
    minScore: 500,
    color: 'text-amber-400 border-amber-500/50 bg-amber-500/10',
    description: 'Unbelievable mastery of risk & probability!',
  },
  {
    title: '400',
    minScore: 400,
    color: 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10',
    description: 'Superior strategy and multi-stacking precision.',
  },
  {
    title: '300',
    minScore: 300,
    color: 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10',
    description: 'Solid performance above baseline par.',
  },
  {
    title: '200',
    minScore: 200,
    color: 'text-blue-400 border-blue-500/50 bg-blue-500/10',
    description: 'Respectable run. Mind the bust risks!',
  },
  {
    title: '100',
    minScore: 100,
    color: 'text-purple-400 border-purple-500/50 bg-purple-500/10',
    description: 'Getting the hang of it. Keep pushing!',
  },
  {
    title: '0',
    minScore: 0,
    color: 'text-slate-400 border-slate-500/50 bg-slate-500/10',
    description: 'Keep pushing your luck to score big!',
  },
];

export function getParRank(score: number): ParRank {
  return PAR_RANKS.find((r) => score >= r.minScore) || PAR_RANKS[PAR_RANKS.length - 1];
}
