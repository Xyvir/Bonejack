import React, { useState, useEffect, useMemo } from 'react';
import {
  CategoryKey,
  DominoTile,
  GamePhase,
  GameStats,
  ScorecardSlot,
} from './types';
import { CATEGORIES, getParRank } from './data/categories';
import {
  calculatePipTotal,
  calculateTileScoringValue,
  generateDoubleSixDeck,
  getEligibleTilesForCategory,
  isCategoryValidForHand,
  shuffleArray,
} from './utils/dominoUtils';
import { DominoTileView, FishboneIcon } from './components/DominoTileView';
import { ActiveHandView } from './components/ActiveHandView';
import { ScorecardView } from './components/ScorecardView';
import { GameOverModal } from './components/GameOverModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { StatsModal } from './components/StatsModal';
import {
  playClackSound,
  playBustSound,
  toggleAudioMute,
  getAudioIsMuted,
} from './utils/audioUtils';
import {
  triggerDrawTileHaptic,
  triggerBustHaptic,
  triggerScoreHandHaptic,
  triggerBonejackHaptic,
  triggerBlockHaptic,
  triggerLockTileHaptic,
} from './utils/hapticUtils';
import {
  Flame,
  HelpCircle,
  BarChart3,
  RotateCcw,
  Sparkles,
  Award,
  Trophy,
  CheckCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';

const LOCAL_STORAGE_STATS_KEY = 'bonejack_game_stats_v1';

// Helper to create fresh empty scorecard slots
const createInitialSlots = (): Record<CategoryKey, ScorecardSlot> => {
  const initial: Partial<Record<CategoryKey, ScorecardSlot>> = {};
  CATEGORIES.forEach((cat) => {
    initial[cat.key] = {
      key: cat.key,
      status: 'open',
      lockedTile: null,
      bonejackStack: [],
      isBlocked: false,
    };
  });
  return initial as Record<CategoryKey, ScorecardSlot>;
};

export default function App() {
  // Game state initialized with full valid slots schema
  const [boneyard, setBoneyard] = useState<DominoTile[]>([]);
  const [hand, setHand] = useState<DominoTile[]>([]);
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [slots, setSlots] = useState<Record<CategoryKey, ScorecardSlot>>(createInitialSlots);

  // Selection states
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);
  const [selectedTileToLock, setSelectedTileToLock] = useState<DominoTile | null>(null);

  // Audio mute state
  const [isAudioMuted, setIsAudioMuted] = useState(getAudioIsMuted());

  const handleToggleMute = () => {
    const muted = toggleAudioMute();
    setIsAudioMuted(muted);
  };
  // Modals
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);

  // Statistics
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse stats from localStorage', e);
    }
    return {
      gamesPlayed: 0,
      highestScore: 0,
      totalBonejacks: 0,
      winsCount: 0,
      lastScore: 0,
      history: [],
    };
  });

  // Start new game
  const handleNewGame = () => {
    const fullDeck = generateDoubleSixDeck();
    const shuffled = shuffleArray(fullDeck);
    setBoneyard(shuffled);
    setHand([]);
    setPhase('idle');
    setSlots(createInitialSlots());
    setSelectedCategory(null);
    setSelectedTileToLock(null);
    setIsGameOverOpen(false);
  };

  // On mount, initialize
  useEffect(() => {
    handleNewGame();
  }, []);

  // Save stats to localStorage
  const saveStats = (updated: GameStats) => {
    setStats(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save stats to localStorage', e);
    }
  };

  // Evaluate valid categories for current hand
  const validCategories = useMemo(() => {
    const result: Partial<Record<CategoryKey, boolean>> = {};
    CATEGORIES.forEach((cat) => {
      result[cat.key] = isCategoryValidForHand(cat.key, hand);
    });
    return result as Record<CategoryKey, boolean>;
  }, [hand]);

  // Eligible tiles for currently selected category
  const eligibleTilesForSelectedCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return getEligibleTilesForCategory(selectedCategory, hand);
  }, [selectedCategory, hand]);

  // Start draw round / draw next tile
  const handleDrawTile = () => {
    if (boneyard.length === 0) return;

    const [nextTile, ...remainingBoneyard] = boneyard;
    const newHand = [...hand, nextTile];
    const newPipTotal = calculatePipTotal(newHand);

    setHand(newHand);
    setBoneyard(remainingBoneyard);

    if (newPipTotal >= 22) {
      // BUSTED!
      playBustSound();
      triggerBustHaptic();

      // Check how many open categories remain
      const openCategories = CATEGORIES.filter((c) => {
        const slot = slots[c.key];
        if (c.key === 'bonejack') {
          return !slot.isBlocked;
        }
        return slot.status !== 'scored' && !slot.isBlocked;
      });

      if (openCategories.length <= 1) {
        // Final bust! Auto-block the last remaining open category (if any) and end game immediately
        const newSlots = { ...slots };
        if (openCategories.length === 1) {
          const lastCatKey = openCategories[0].key;
          newSlots[lastCatKey] = {
            ...newSlots[lastCatKey],
            isBlocked: true,
            status: 'blocked',
            lockedTile: nextTile,
          };
        }
        setSlots(newSlots);

        const unusedDrawn = newHand.filter((t) => t.id !== nextTile.id);
        const washedBoneyard = shuffleArray([...remainingBoneyard, ...unusedDrawn]);

        setBoneyard(washedBoneyard);
        setHand([]);
        setSelectedCategory(null);
        setSelectedTileToLock(null);

        checkAndTriggerGameOver(newSlots, washedBoneyard.length);
      } else {
        setPhase('busted_selection');
        setSelectedCategory(null);
        // Auto pick last drawn tile as sacrifice default
        setSelectedTileToLock(nextTile);
      }
    } else {
      playClackSound();
      triggerDrawTileHaptic();
      setPhase('drawing');
    }
  };

  // Stop & Score trigger
  const handleStopAndScore = () => {
    if (hand.length === 0) return;
    setPhase('scoring_selection');

    // Auto-select first valid category if any
    const firstValidCat = CATEGORIES.find((c) => validCategories[c.key]);
    if (firstValidCat) {
      setSelectedCategory(firstValidCat.key);
      const eligible = getEligibleTilesForCategory(firstValidCat.key, hand);
      if (eligible.length > 0) {
        // Pick tile with highest pips as default candidate
        const highestPipTile = [...eligible].sort(
          (a, b) => b.top + b.bottom - (a.top + a.bottom)
        )[0];
        setSelectedTileToLock(highestPipTile);
      }
    }
  };

  // Explicit tile selection handler
  const handleSelectTileToLock = (tile: DominoTile) => {
    setSelectedTileToLock(tile);
  };

  // User taps category slot
  const handleSelectCategory = (catKey: CategoryKey) => {
    setSelectedCategory(catKey);

    const isBusted = calculatePipTotal(hand) >= 22;

    if (!isBusted) {
      const eligible = getEligibleTilesForCategory(catKey, hand);
      if (eligible.length > 0) {
        // If current selected tile is not in eligible list, pick highest scoring eligible tile
        if (!selectedTileToLock || !eligible.some((t) => t.id === selectedTileToLock.id)) {
          const highestTile = [...eligible].sort(
            (a, b) => calculateTileScoringValue(b) - calculateTileScoringValue(a)
          )[0];
          setSelectedTileToLock(highestTile);
        }
      }
    } else {
      if (!selectedTileToLock && hand.length > 0) {
        setSelectedTileToLock(hand[hand.length - 1]);
      }
    }
  };

  // Check if game is over
  const checkAndTriggerGameOver = (
    updatedSlots: Record<CategoryKey, ScorecardSlot>,
    remainingBoneyardCount: number = boneyard.length,
    currentHandCount: number = hand.length
  ) => {
    // 10 standard slots must be resolved (scored or blocked)
    const standardResolved = CATEGORIES.filter((c) => c.key !== 'bonejack').every(
      (c) => updatedSlots[c.key].status === 'scored' || updatedSlots[c.key].isBlocked
    );

    // Bonejack is closed when blocked
    const bonejackBlocked = updatedSlots.bonejack.isBlocked;

    // Remaining open categories
    const remainingOpenCount = CATEGORIES.filter((c) => {
      const slot = updatedSlots[c.key];
      if (c.key === 'bonejack') return !slot.isBlocked;
      return slot.status !== 'scored' && !slot.isBlocked;
    }).length;

    // Game is over if all categories resolved, no open slots remain, or out of tiles & hand
    const isGameOver =
      (standardResolved && bonejackBlocked) ||
      remainingOpenCount === 0 ||
      (remainingBoneyardCount === 0 && currentHandCount === 0);

    if (isGameOver) {
      // Calculate final total score
      let totalPts = 0;
      let bonejackCount = updatedSlots.bonejack.bonejackStack.length;

      CATEGORIES.forEach((cat) => {
        const slot = updatedSlots[cat.key];
        if (!slot) return;
        if (slot.isBlocked && cat.key !== 'bonejack') return;

        if (cat.key === 'bonejack') {
          const scoreValue = slot.bonejackStack.reduce((s, t) => s + calculateTileScoringValue(t), 0);
          totalPts += scoreValue * cat.multiplier;
        } else if (slot.status === 'scored' && slot.lockedTile) {
          totalPts += calculateTileScoringValue(slot.lockedTile) * cat.multiplier;
        }
      });

      // Completion bonuses
      [1, 2, 3, 4].forEach((tierNum) => {
        const tierCats = CATEGORIES.filter((c) => c.tier === tierNum);
        const hasBlock = tierCats.some((c) => updatedSlots[c.key].isBlocked);
        if (!hasBlock) {
          if (tierNum === 1) totalPts += 10;
          if (tierNum === 2) totalPts += 20;
          if (tierNum === 3) totalPts += 30;
          if (tierNum === 4) totalPts += 40;
        }
      });

      const rank = getParRank(totalPts);

      // Record stats
      const newHistoryItem = {
        date: new Date().toLocaleDateString(),
        score: totalPts,
        bonejacks: bonejackCount,
        rank: rank.title,
      };

      const updatedStats: GameStats = {
        gamesPlayed: stats.gamesPlayed + 1,
        highestScore: Math.max(stats.highestScore, totalPts),
        totalBonejacks: stats.totalBonejacks + bonejackCount,
        winsCount: totalPts >= 150 ? stats.winsCount + 1 : stats.winsCount,
        lastScore: totalPts,
        history: [newHistoryItem, ...stats.history],
      };

      saveStats(updatedStats);
      setStats(updatedStats);
      setPhase('game_over');
      setIsGameOverOpen(true);
      return true;
    }

    return false;
  };

  // Confirm scoring lock
  const handleConfirmLock = (catKey?: CategoryKey, tileToLock?: DominoTile) => {
    const category = catKey || selectedCategory;
    const tile = tileToLock || selectedTileToLock;
    if (!category || !tile) return;

    if (category === 'bonejack') {
      triggerBonejackHaptic();
    } else {
      triggerScoreHandHaptic();
    }

    const newSlots = { ...slots };

    if (category === 'bonejack') {
      newSlots.bonejack = {
        ...newSlots.bonejack,
        status: 'scored',
        bonejackStack: [...newSlots.bonejack.bonejackStack, tile],
      };
    } else {
      newSlots[category] = {
        ...newSlots[category],
        status: 'scored',
        lockedTile: tile,
      };
    }

    setSlots(newSlots);

    // Return unused drawn tiles to boneyard wash
    const unusedDrawn = hand.filter((t) => t.id !== tile.id);
    const washedBoneyard = shuffleArray([...boneyard, ...unusedDrawn]);

    setBoneyard(washedBoneyard);
    setHand([]);
    setSelectedCategory(null);
    setSelectedTileToLock(null);

    const isGameOver = checkAndTriggerGameOver(newSlots, washedBoneyard.length);
    if (!isGameOver) {
      setPhase('idle');
    }
  };

  // Confirm bust block
  const handleConfirmBlock = (catKey?: CategoryKey, tileToLock?: DominoTile) => {
    const category = catKey || selectedCategory;
    const tile = tileToLock || selectedTileToLock;
    if (!category || !tile) return;

    triggerBlockHaptic();

    const newSlots = { ...slots };
    newSlots[category] = {
      ...newSlots[category],
      isBlocked: true,
      status: 'blocked',
      lockedTile: tile,
    };

    setSlots(newSlots);

    // Return remaining tiles in hand to boneyard wash
    const unusedDrawn = hand.filter((t) => t.id !== tile.id);
    const washedBoneyard = shuffleArray([...boneyard, ...unusedDrawn]);

    setBoneyard(washedBoneyard);
    setHand([]);
    setSelectedCategory(null);
    setSelectedTileToLock(null);

    const isGameOver = checkAndTriggerGameOver(newSlots, washedBoneyard.length);
    if (!isGameOver) {
      setPhase('idle');
    }
  };

  // Current Live Score calculation
  const currentLiveScore = useMemo(() => {
    let pts = 0;
    CATEGORIES.forEach((cat) => {
      const slot = slots[cat.key];
      if (!slot) return;
      if (slot.isBlocked && cat.key !== 'bonejack') return;

      if (cat.key === 'bonejack') {
        const scoreValue = slot.bonejackStack.reduce((s, t) => s + calculateTileScoringValue(t), 0);
        pts += scoreValue * cat.multiplier;
      } else if (slot.status === 'scored' && slot.lockedTile) {
        pts += calculateTileScoringValue(slot.lockedTile) * cat.multiplier;
      }
    });

    [1, 2, 3, 4].forEach((tNum) => {
      const tierCats = CATEGORIES.filter((c) => c.tier === tNum);
      const isCompleted =
        tierCats.length > 0 &&
        tierCats.every((c) => slots[c.key]?.status === 'scored' && !slots[c.key]?.isBlocked);
      if (isCompleted) {
        if (tNum === 1) pts += 10;
        if (tNum === 2) pts += 20;
        if (tNum === 3) pts += 30;
        if (tNum === 4) pts += 40;
      }
    });

    return pts;
  }, [slots]);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-amber-400 selection:text-stone-950 pb-16 overflow-x-hidden">
      {/* Top Bar Header */}
      <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-stone-800 shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          {/* Brand Name */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-400/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 rotate-180">
              <FishboneIcon className="w-5 h-5 text-amber-400" orientation="horizontal" />
            </div>
            <div>
              <h1 className="font-black text-lg tracking-wider uppercase bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                BONEJACK
              </h1>
              <p className="text-[10px] text-stone-400 font-medium tracking-tight">
                Push-Your-Luck Dominoes
              </p>
            </div>
          </div>

          {/* Current Score Display */}
          <div className="flex items-center gap-2 bg-stone-900 border border-stone-800 rounded-xl px-3 py-1.5 shadow-inner">
            <span className="text-[10px] uppercase font-extrabold text-stone-400 tracking-wider">
              SCORE
            </span>
            <span className="text-xl font-black font-mono text-amber-400">
              {currentLiveScore}
            </span>
          </div>

          {/* Navigation Controls - 2x2 Icon Box Grid */}
          <div className="grid grid-cols-2 gap-1 bg-stone-900/80 p-1 border border-stone-800 rounded-xl shadow-sm">
            <button
              onClick={handleToggleMute}
              className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center border ${
                isAudioMuted
                  ? 'text-stone-500 bg-stone-950/60 border-stone-800/80 hover:text-stone-300'
                  : 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 border-amber-400/30'
              }`}
              title={isAudioMuted ? 'Unmute SFX' : 'Mute SFX'}
            >
              {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setIsHowToPlayOpen(true)}
              className="p-1.5 text-stone-300 hover:text-amber-400 bg-stone-950/80 hover:bg-stone-800 border border-stone-800 rounded-lg transition-all cursor-pointer flex items-center justify-center"
              title="How to Play"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsStatsOpen(true)}
              className="p-1.5 text-stone-300 hover:text-amber-400 bg-stone-950/80 hover:bg-stone-800 border border-stone-800 rounded-lg transition-all cursor-pointer flex items-center justify-center"
              title="Career Statistics"
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleNewGame}
              className="p-1.5 text-stone-300 hover:text-amber-400 bg-stone-950/80 hover:bg-stone-800 border border-stone-800 rounded-lg transition-all cursor-pointer flex items-center justify-center"
              title="New Game"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Layout */}
      <main className="max-w-4xl mx-auto px-4 pt-4 flex flex-col gap-6">
        {/* Active Hand Drawing Panel */}
        <ActiveHandView
          hand={hand}
          boneyard={boneyard}
          phase={phase}
          onDrawTile={handleDrawTile}
          onStartRound={handleDrawTile}
          selectedTileToLock={selectedTileToLock}
          onSelectTileToLock={handleSelectTileToLock}
          eligibleTileIds={eligibleTilesForSelectedCategory.map((t) => t.id)}
        />

        {/* Tiered Scorecard Playmat */}
        <ScorecardView
          slots={slots}
          phase={phase}
          validCategories={validCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          selectedTileToLock={selectedTileToLock}
          onSelectTileToLock={handleSelectTileToLock}
          onConfirmLock={handleConfirmLock}
          onConfirmBlock={handleConfirmBlock}
          hand={hand}
        />
      </main>

      {/* Modals */}
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />

      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={stats}
        onResetStats={() => {
          const reset: GameStats = {
            gamesPlayed: 0,
            highestScore: 0,
            totalBonejacks: 0,
            winsCount: 0,
            lastScore: 0,
            history: [],
          };
          saveStats(reset);
          setStats(reset);
        }}
      />

      <GameOverModal
        isOpen={isGameOverOpen}
        slots={slots}
        highestScore={stats.highestScore}
        history={stats.history}
        onPlayAgain={handleNewGame}
      />
    </div>
  );
}
