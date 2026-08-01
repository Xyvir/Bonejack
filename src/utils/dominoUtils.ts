import { CategoryKey, DominoTile } from '../types';

export function generateDoubleSixDeck(): DominoTile[] {
  const deck: DominoTile[] = [];
  for (let top = 0; top <= 6; top++) {
    for (let bottom = top; bottom <= 6; bottom++) {
      deck.push({
        id: `tile-${top}-${bottom}`,
        top,
        bottom,
      });
    }
  }
  return deck;
}

export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function calculatePipTotal(tiles: DominoTile[]): number {
  return tiles.reduce((sum, tile) => sum + tile.top + tile.bottom, 0);
}

export function calculateTileScoringValue(tile: DominoTile): number {
  const topVal = tile.top === 0 ? 7 : tile.top;
  const bottomVal = tile.bottom === 0 ? 7 : tile.bottom;
  return topVal + bottomVal;
}

export function getTileHalves(tiles: DominoTile[]): number[] {
  const halves: number[] = [];
  for (const tile of tiles) {
    halves.push(tile.top);
    halves.push(tile.bottom);
  }
  return halves;
}

export function getHalfCounts(tiles: DominoTile[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const tile of tiles) {
    counts[tile.top] = (counts[tile.top] || 0) + 1;
    counts[tile.bottom] = (counts[tile.bottom] || 0) + 1;
  }
  return counts;
}

function getPairCount(counts: Record<number, number>): number {
  let totalPairs = 0;
  for (const key in counts) {
    totalPairs += Math.floor(counts[key] / 2);
  }
  return totalPairs;
}

function hasSplitPair(hand: DominoTile[]): boolean {
  if (hand.length < 2) return false;
  for (let pip = 0; pip <= 6; pip++) {
    let count = 0;
    for (const tile of hand) {
      if (tile.top === pip || tile.bottom === pip) {
        count++;
      }
    }
    if (count >= 2) return true;
  }
  return false;
}

function hasSplitTriplet(hand: DominoTile[]): boolean {
  if (hand.length < 3) return false;
  for (let pip = 0; pip <= 6; pip++) {
    let count = 0;
    for (const tile of hand) {
      if (tile.top === pip || tile.bottom === pip) {
        count++;
      }
    }
    if (count >= 3) return true;
  }
  return false;
}

function hasConsecutiveSequence(uniqueNumbers: number[], seqLength: number): boolean {
  const sorted = Array.from(new Set(uniqueNumbers)).sort((a, b) => a - b);
  if (sorted.length < seqLength) return false;

  let currentSeq = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1] + 1) {
      currentSeq++;
      if (currentSeq >= seqLength) return true;
    } else {
      currentSeq = 1;
    }
  }
  return false;
}

export function isCategoryValidForHand(categoryKey: CategoryKey, hand: DominoTile[]): boolean {
  if (hand.length === 0) return false;
  const pipTotal = calculatePipTotal(hand);
  if (pipTotal > 21) return false;

  const halves = getTileHalves(hand);
  const counts = getHalfCounts(hand);
  const pairCount = getPairCount(counts);

  switch (categoryKey) {
    case 'free_space':
      return true;

    case 'one_double':
      return hand.some((t) => t.top === t.bottom);

    case 'pair':
      return hasSplitPair(hand);

    case 'two_pair':
      return pairCount >= 2;

    case 'three_kind':
      return hasSplitTriplet(hand);

    case 'small_straight':
      return hasConsecutiveSequence(halves, 4);

    case 'evens':
      return hand.length >= 2 && halves.every((h) => h % 2 === 0);

    case 'odds':
      return hand.length >= 2 && halves.every((h) => h % 2 !== 0);

    case 'large_straight':
      return hasConsecutiveSequence(halves, 5);

    case 'four_blanks':
      return (counts[0] || 0) >= 4;

    case 'three_pair':
      return pairCount >= 3;

    case 'five_bones':
      return hand.length >= 5;

    case 'bonejack':
      return pipTotal === 21;

    default:
      return false;
  }
}

export function getEligibleTilesForCategory(categoryKey: CategoryKey, hand: DominoTile[]): DominoTile[] {
  if (!isCategoryValidForHand(categoryKey, hand)) return [];

  const counts = getHalfCounts(hand);

  switch (categoryKey) {
    case 'free_space':
    case 'bonejack':
    case 'evens':
    case 'odds':
    case 'five_bones':
      return [...hand];

    case 'pair': {
      const splitPairPips = new Set<number>();
      for (let pip = 0; pip <= 6; pip++) {
        let count = 0;
        for (const tile of hand) {
          if (tile.top === pip || tile.bottom === pip) {
            count++;
          }
        }
        if (count >= 2) {
          splitPairPips.add(pip);
        }
      }
      return hand.filter((t) => splitPairPips.has(t.top) || splitPairPips.has(t.bottom));
    }

    case 'two_pair':
    case 'three_pair': {
      // Tiles that contain a half with count >= 2
      const pairNumbers = new Set(
        Object.keys(counts)
          .map(Number)
          .filter((num) => counts[num] >= 2)
      );
      return hand.filter((t) => pairNumbers.has(t.top) || pairNumbers.has(t.bottom));
    }

    case 'three_kind': {
      const splitTripletPips = new Set<number>();
      for (let pip = 0; pip <= 6; pip++) {
        let count = 0;
        for (const tile of hand) {
          if (tile.top === pip || tile.bottom === pip) {
            count++;
          }
        }
        if (count >= 3) {
          splitTripletPips.add(pip);
        }
      }
      return hand.filter((t) => splitTripletPips.has(t.top) || splitTripletPips.has(t.bottom));
    }

    case 'four_blanks': {
      return hand.filter((t) => t.top === 0 || t.bottom === 0);
    }

    case 'one_double': {
      return hand.filter((t) => t.top === t.bottom);
    }

    case 'small_straight':
    case 'large_straight': {
      // For straights, return any tiles contributing to straight
      return [...hand];
    }

    default:
      return [...hand];
  }
}

export function calculateBustProbability(
  currentTotal: number,
  boneyard: DominoTile[]
): {
  bustingTilesCount: number;
  totalRemaining: number;
  probabilityPercentage: number;
  safeTilesCount: number;
} {
  if (boneyard.length === 0) {
    return {
      bustingTilesCount: 0,
      totalRemaining: 0,
      probabilityPercentage: 0,
      safeTilesCount: 0,
    };
  }

  const bustingTilesCount = boneyard.filter(
    (tile) => currentTotal + tile.top + tile.bottom >= 22
  ).length;

  const safeTilesCount = boneyard.length - bustingTilesCount;
  const probabilityPercentage = Math.round((bustingTilesCount / boneyard.length) * 100);

  return {
    bustingTilesCount,
    totalRemaining: boneyard.length,
    probabilityPercentage,
    safeTilesCount,
  };
}
