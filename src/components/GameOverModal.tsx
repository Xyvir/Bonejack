import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import { CategoryKey, ScorecardSlot } from '../types';
import { CATEGORIES, getParRank, PAR_RANKS, TIERS } from '../data/categories';
import { calculateTileScoringValue } from '../utils/dominoUtils';
import { Award, Trophy, RotateCcw, Flame, Check, TrendingUp, Target, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  slots: Record<CategoryKey, ScorecardSlot>;
  highestScore?: number;
  history?: Array<{ date: string; score: number; bonejacks: number; rank: string }>;
  onPlayAgain: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  slots,
  highestScore = 0,
  history = [],
  onPlayAgain,
}) => {
  // Calculate scores
  let totalTilePoints = 0;
  let totalBonusPoints = 0;
  let bonejackPoints = 0;

  // Tier scores breakdown
  const tierScores: Record<
    number,
    { tilesScore: number; bonusScore: number; isBonusEarned: boolean }
  > = {
    1: { tilesScore: 0, bonusScore: 0, isBonusEarned: false },
    2: { tilesScore: 0, bonusScore: 0, isBonusEarned: false },
    3: { tilesScore: 0, bonusScore: 0, isBonusEarned: false },
    4: { tilesScore: 0, bonusScore: 0, isBonusEarned: false },
    5: { tilesScore: 0, bonusScore: 0, isBonusEarned: false },
  };

  CATEGORIES.forEach((cat) => {
    const slot = slots[cat.key];
    if (!slot) return;
    if (slot.isBlocked && cat.key !== 'bonejack') return;

    if (cat.key === 'bonejack') {
      const stackPoints = slot.bonejackStack.reduce((sum, t) => sum + calculateTileScoringValue(t), 0);
      const pts = stackPoints * cat.multiplier;
      bonejackPoints += pts;
      tierScores[5].tilesScore += pts;
    } else if (slot.status === 'scored' && slot.lockedTile) {
      const tilePoints = calculateTileScoringValue(slot.lockedTile);
      const pts = tilePoints * cat.multiplier;
      tierScores[cat.tier].tilesScore += pts;
      totalTilePoints += pts;
    }
  });

  // Calculate completion bonuses - only earned when ALL slots in tier are successfully scored
  [1, 2, 3, 4].forEach((tNum) => {
    const tierCats = CATEGORIES.filter((c) => c.tier === tNum);
    const isCompleted =
      tierCats.length > 0 &&
      tierCats.every((c) => slots[c.key]?.status === 'scored' && !slots[c.key]?.isBlocked);
    tierScores[tNum].isBonusEarned = isCompleted;

    if (isCompleted) {
      const tierDef = TIERS[tNum as 1 | 2 | 3 | 4];
      tierScores[tNum].bonusScore = tierDef.completionBonus;
      totalBonusPoints += tierDef.completionBonus;
    }
  });

  const finalTotalScore = totalTilePoints + bonejackPoints + totalBonusPoints;
  const parRank = getParRank(finalTotalScore);

  // Calculate next rank above user's current rank
  const currentRankIndex = PAR_RANKS.findIndex((r) => r.title === parRank.title);
  const nextRank = currentRankIndex > 0 ? PAR_RANKS[currentRankIndex - 1] : null;
  const pointsNeeded = nextRank ? nextRank.minScore - finalTotalScore : 0;

  // Calculate expected value (average of non-zero games)
  const nonZeroGames = (history || []).filter((g) => g.score > 0);
  const expectedValue =
    nonZeroGames.length > 0
      ? Math.round(nonZeroGames.reduce((acc, g) => acc + g.score, 0) / nonZeroGames.length)
      : null;

  useEffect(() => {
    if (isOpen) {
      // Fire confetti celebration if user achieved good score
      if (finalTotalScore >= 150) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  }, [isOpen, finalTotalScore]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-stone-900 border-2 border-amber-500/40 rounded-3xl p-6 max-w-lg w-full shadow-2xl my-8 relative"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-400/10 border-2 border-amber-400/40 mb-3 text-amber-400">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-stone-100 tracking-tight uppercase">
              Game Complete!
            </h2>
            <p className="text-stone-400 text-xs mt-1">All scorecard slots have been resolved.</p>
          </div>

          {/* Par Rank & Final Score Hero */}
          <div className="bg-stone-950 rounded-2xl p-4 border border-stone-800 text-center mb-6 shadow-inner">
            <span className="text-xs uppercase tracking-widest text-stone-400 font-bold">
              Final Total Score
            </span>
            <div className="text-5xl font-black text-amber-400 font-mono my-1">
              {finalTotalScore}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-xs font-black uppercase tracking-wider mt-2 ${parRank.color}`}
            >
              <Award className="w-4 h-4" />
              <span>Rank: {parRank.title}</span>
            </div>
            <p className="text-stone-400 text-xs mt-2 italic">{parRank.description}</p>

            {/* Next Rank Info */}
            {nextRank ? (
              <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between text-xs px-2.5 bg-stone-900/60 rounded-xl py-2 border border-stone-800">
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="text-left">
                    <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block leading-none">
                      Next Rank
                    </span>
                    <span className="font-black text-stone-200 text-xs mt-0.5 block">
                      {nextRank.title}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono font-black text-amber-400 text-xs block">
                    +{pointsNeeded} pts needed
                  </span>
                  <span className="text-stone-400 text-[10px] block mt-0.5">
                    Target: {nextRank.minScore} pts
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-center gap-1.5 text-xs text-amber-400 font-extrabold uppercase tracking-wider bg-amber-500/10 rounded-xl py-2 border border-amber-500/20">
                <Sparkles className="w-4 h-4" />
                <span>Pinnacle Rank Achieved!</span>
              </div>
            )}

            {/* Stats Summary: All-Time High Score & Expected Value */}
            <div className="mt-3 pt-3 border-t border-stone-800/80 grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900/60 border border-stone-800">
                <div className="flex items-center gap-1 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  High Score
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono font-black text-amber-300 text-sm">
                    {Math.max(highestScore, finalTotalScore)}
                  </span>
                  {finalTotalScore > highestScore && highestScore > 0 && (
                    <span className="bg-amber-400/20 text-amber-400 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border border-amber-400/30 uppercase tracking-wider animate-pulse">
                      New Best!
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900/60 border border-stone-800">
                <div className="flex items-center gap-1 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Expected Value
                </div>
                <span className="font-mono font-black text-emerald-300 text-sm mt-0.5">
                  {expectedValue !== null ? `${expectedValue} pts` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Score Breakdown Table */}
          <div className="space-y-2 mb-6 text-xs">
            <h4 className="font-extrabold text-stone-300 uppercase tracking-wider text-[11px] mb-2">
              Score Breakdown
            </h4>

            {[1, 2, 3, 4, 5].map((tNum) => {
              const tierDef = TIERS[tNum as keyof typeof TIERS];
              const scoreData = tierScores[tNum];

              return (
                <div
                  key={tNum}
                  className="flex items-center justify-between p-2.5 bg-stone-950/60 rounded-xl border border-stone-800/80 gap-2 whitespace-nowrap overflow-hidden"
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`font-bold text-xs ${tierDef.color.headerText}`}>
                      {tierDef.name}
                    </span>
                    <span className="text-stone-500 text-[11px]">({tierDef.multiplier}x)</span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-stone-200 font-semibold text-xs">
                      {scoreData.tilesScore} pts
                    </span>

                    {tNum <= 4 && (
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[11px] px-2 py-0.5 rounded ${
                          scoreData.isBonusEarned
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-stone-800/80 text-stone-500'
                        }`}
                      >
                        {scoreData.isBonusEarned ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>+{tierDef.completionBonus} Bonus</span>
                          </>
                        ) : (
                          <span>+0 Bonus</span>
                        )}
                      </span>
                    )}

                    {tNum === 5 && (
                      <span className="inline-flex items-center gap-1 font-bold text-[11px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                        <Flame className="w-3 h-3 shrink-0" /> Stackable
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Button */}
          <button
            onClick={onPlayAgain}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-sm tracking-wider uppercase cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" /> Play New Game
          </button>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
};
