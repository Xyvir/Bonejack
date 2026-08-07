import React from 'react';
import { motion } from 'motion/react';
import { CategoryKey, DominoTile, GamePhase, ScorecardSlot, TierId } from '../types';
import { CATEGORIES, TIERS } from '../data/categories';
import { DominoTileView } from './DominoTileView';
import { Lock, Ban, Flame, CheckCircle2, ShieldAlert, Award, Star, MousePointerClick } from 'lucide-react';
import { getEligibleTilesForCategory, calculateTileScoringValue } from '../utils/dominoUtils';

interface ScorecardViewProps {
  slots: Record<CategoryKey, ScorecardSlot>;
  phase: GamePhase;
  validCategories: Record<CategoryKey, boolean>;
  selectedCategory: CategoryKey | null;
  onSelectCategory: (key: CategoryKey) => void;
  selectedTileToLock: DominoTile | null;
  onSelectTileToLock?: (tile: DominoTile) => void;
  onConfirmLock: (catKey?: CategoryKey, tile?: DominoTile) => void;
  onConfirmBlock: (catKey?: CategoryKey, tile?: DominoTile) => void;
  hand: DominoTile[];
}

export const ScorecardView: React.FC<ScorecardViewProps> = ({
  slots,
  phase,
  validCategories,
  selectedCategory,
  onSelectCategory,
  selectedTileToLock,
  onSelectTileToLock,
  onConfirmLock,
  onConfirmBlock,
  hand,
}) => {
  // Check if a tier has any face-down bust tiles
  const isTierVoided = (tierId: TierId): boolean => {
    const tierCategories = CATEGORIES.filter((c) => c.tier === tierId);
    return tierCategories.some((c) => slots[c.key]?.isBlocked);
  };

  // Calculate score for a single category
  const getCategoryScore = (key: CategoryKey): number => {
    const slot = slots[key];
    const catDef = CATEGORIES.find((c) => c.key === key);
    if (!slot || !catDef) return 0;
    if (slot.isBlocked && key !== 'bonejack') return 0;

    if (key === 'bonejack') {
      const stackPoints = slot.bonejackStack.reduce((sum, t) => sum + calculateTileScoringValue(t), 0);
      return stackPoints * catDef.multiplier;
    }

    if (slot.status === 'scored' && slot.lockedTile) {
      const tilePoints = calculateTileScoringValue(slot.lockedTile);
      return tilePoints * catDef.multiplier;
    }

    return 0;
  };

  const activePipTotal = hand.reduce((s, t) => s + t.top + t.bottom, 0);
  const isBusted = activePipTotal >= 22;

  return (
    <div className="flex flex-col gap-5">
      {/* Render Scorecard Tiers (1 to 5) */}
      {[1, 2, 3, 4, 5].map((tierNum) => {
        const tierId = tierNum as TierId;
        const tierDef = TIERS[tierId];
        const tierCategories = CATEGORIES.filter((c) => c.tier === tierId);
        const isCompleted =
          tierCategories.length > 0 &&
          tierCategories.every((c) => slots[c.key]?.status === 'scored' && !slots[c.key]?.isBlocked);
        const isVoided = isTierVoided(tierId);

        return (
          <div
            key={tierId}
            className={`bg-stone-900/90 border rounded-2xl p-4 shadow-xl relative overflow-hidden transition-all ${tierDef.color.borderAccent} ${tierDef.color.bgGlow}`}
          >
            {/* Tier Header */}
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-2 mb-3 gap-2 flex-nowrap">
              <div className="flex items-center gap-1.5 min-w-0 shrink">
                <span className={`font-black text-xs sm:text-sm tracking-wider uppercase truncate ${tierDef.color.headerText}`}>
                  {tierDef.name}
                </span>
                <span className={`font-bold text-[11px] sm:text-xs px-2 py-0.5 rounded-full border shrink-0 ${tierDef.color.multiplierBadge}`}>
                  {tierDef.multiplier}x
                </span>
              </div>

              {tierDef.completionBonus > 0 && (
                <div
                  className={`flex items-center gap-1 text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full border shrink-0 whitespace-nowrap ${
                    isCompleted
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                      : isVoided
                      ? 'bg-stone-800/80 text-stone-500 border-stone-700 line-through'
                      : 'bg-stone-950/60 text-stone-400 border-stone-800'
                  }`}
                  title={
                    isCompleted
                      ? 'Tier completed! Bonus awarded.'
                      : isVoided
                      ? 'Tier voided due to bust tile.'
                      : 'Fill all slots in this tier to earn bonus points.'
                  }
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    Set Bonus +{tierDef.completionBonus}
                    {isCompleted ? ' ✓' : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {tierCategories.map((cat) => {
                const slot = slots[cat.key];
                const isValidForHand = validCategories[cat.key];
                const isSelected = selectedCategory === cat.key;
                const score = getCategoryScore(cat.key);

                // Interaction state for slot
                const isSelectableInScoring =
                  hand.length > 0 &&
                  !isBusted &&
                  isValidForHand &&
                  (slot?.status === 'open' || (cat.key === 'bonejack' && !slot?.isBlocked));

                const isSelectableInBust =
                  hand.length > 0 &&
                  isBusted &&
                  cat.key !== 'bonejack' &&
                  slot?.status === 'open' &&
                  !slot?.isBlocked;

                const isClickable = isSelectableInScoring || isSelectableInBust;

                const candidateTiles = isBusted
                  ? hand
                  : getEligibleTilesForCategory(cat.key, hand);

                const handleCardClick = () => {
                  if (!isClickable) return;
                  if (isSelected) {
                    // Second tap / confirmation
                    if (isBusted) {
                      onConfirmBlock();
                    } else {
                      onConfirmLock();
                    }
                  } else {
                    onSelectCategory(cat.key);
                  }
                };

                const handleCardDoubleClick = () => {
                  if (!isClickable) return;
                  onSelectCategory(cat.key);
                  if (isBusted) {
                    onConfirmBlock();
                  } else {
                    onConfirmLock();
                  }
                };

                return (
                  <motion.div
                    key={cat.key}
                    whileHover={isClickable ? { scale: 1.02 } : {}}
                    whileTap={isClickable ? { scale: 0.98 } : {}}
                    onClick={handleCardClick}
                    onDoubleClick={handleCardDoubleClick}
                    className={`relative rounded-xl p-3.5 border transition-all duration-200 flex flex-col justify-between ${
                      isSelected
                        ? isBusted
                          ? 'border-rose-400 bg-rose-500/10 ring-2 ring-rose-400/50 shadow-lg cursor-pointer'
                          : 'border-amber-400 bg-amber-400/10 ring-2 ring-amber-400/50 shadow-lg cursor-pointer'
                        : isSelectableInScoring
                        ? 'border-amber-400/80 bg-gradient-to-br from-amber-400/10 via-stone-950 to-stone-950 hover:border-amber-300 cursor-pointer shadow-md ring-1 ring-amber-400/30'
                        : isSelectableInBust
                        ? 'border-rose-500/60 bg-rose-950/20 hover:border-rose-400 cursor-pointer shadow-md'
                        : slot?.isBlocked
                        ? 'border-stone-800 bg-stone-950/40 opacity-75'
                        : slot?.status === 'scored'
                        ? 'border-emerald-500/30 bg-emerald-950/20'
                        : hand.length > 0
                        ? 'border-stone-800/80 bg-stone-950/30 opacity-40'
                        : 'border-stone-800 bg-stone-950/60'
                    }`}
                  >
                    {/* Category Title & Badge */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-extrabold text-stone-100 text-sm flex items-center gap-1.5 flex-wrap">
                          {cat.name}
                          {cat.key === 'bonejack' && (
                            <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" />
                          )}
                          {cat.key === 'evens' && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold shrink-0">
                              <span className="w-2 h-2 rounded-full bg-amber-300 inline-block shadow-sm shadow-amber-300/50" /> Yellow Pips
                            </span>
                          )}
                          {cat.key === 'odds' && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold shrink-0">
                              <span className="w-2 h-2 rounded-full bg-sky-400 inline-block shadow-sm shadow-sky-400/50" /> Blue Pips
                            </span>
                          )}
                        </h4>
                        <p className="text-[11px] text-stone-400 mt-0.5 leading-snug">
                          {cat.description}
                        </p>
                      </div>

                      {/* Status / Points Badge */}
                      {slot?.isBlocked ? (
                        cat.key === 'bonejack' && score > 0 ? (
                          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/90 text-amber-300 font-bold text-[10px] border border-rose-700/70 shrink-0 whitespace-nowrap">
                            <Ban className="w-3 h-3 text-rose-400 shrink-0" /> BLOCKED (+{score} PTS)
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/80 text-rose-400 font-bold text-[10px] border border-rose-800/60 shrink-0 whitespace-nowrap">
                            <Ban className="w-3 h-3 shrink-0" /> BLOCKED
                          </div>
                        )
                      ) : cat.key === 'bonejack' && (slot?.bonejackStack?.length ?? 0) > 0 ? (
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-extrabold text-xs border border-amber-400/30 shrink-0 whitespace-nowrap">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" /> +{score} PTS
                        </div>
                      ) : slot?.status === 'scored' ? (
                        <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-xs border border-emerald-500/30 shrink-0 whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3 shrink-0" /> +{score} PTS
                        </div>
                      ) : isSelected ? (
                        <div
                          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full font-black text-[10px] shrink-0 whitespace-nowrap ${
                            isBusted
                              ? 'bg-rose-500 text-stone-950 ring-2 ring-rose-400 animate-pulse'
                              : 'bg-amber-400 text-stone-950 ring-2 ring-amber-300 shadow-md shadow-amber-400/30'
                          }`}
                        >
                          {isBusted ? 'SACRIFICE' : 'SELECTED'}
                        </div>
                      ) : isSelectableInScoring ? (
                        <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-stone-950 font-black text-[10px] tracking-wider uppercase shadow-md shadow-amber-400/40 border border-yellow-200 ring-2 ring-amber-400/40 animate-pulse shrink-0 whitespace-nowrap">
                          CLAIMABLE
                        </div>
                      ) : isSelectableInBust ? (
                        <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-900/90 text-rose-200 font-bold text-[10px] border border-rose-600/60 shrink-0 whitespace-nowrap">
                          SACRIFICE
                        </div>
                      ) : (
                        <div className="px-2.5 py-0.5 rounded-full bg-stone-900/90 text-stone-500 font-semibold text-[10px] border border-stone-800 shrink-0 whitespace-nowrap">
                          OPEN
                        </div>
                      )}
                    </div>

                    {/* Locked Tile Display */}
                    <div className="mt-2 pt-2 border-t border-stone-800/80 min-h-[44px] flex items-center justify-between">
                      {cat.key === 'bonejack' ? (
                        <div className="w-full flex items-center justify-between">
                          {(slot?.bonejackStack?.length ?? 0) === 0 ? (
                            slot?.isBlocked ? (
                              <div className="flex items-center gap-2 text-stone-500 text-xs italic">
                                <DominoTileView isFaceDown size="sm" orientation="vertical" />
                                <span>Slot shut down (0 pts)</span>
                              </div>
                            ) : (
                              <span className="text-stone-500 text-xs italic">
                                Hit 21 pips to stack tiles (5x multiplier)
                              </span>
                            )
                          ) : (
                            <div className="flex items-center justify-between w-full gap-2">
                              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                                {slot?.bonejackStack.map((tile, idx) => (
                                  <DominoTileView
                                    key={idx}
                                    tile={tile}
                                    size="sm"
                                    orientation="vertical"
                                    badgeText={`5x`}
                                  />
                                ))}
                                {slot?.isBlocked && (
                                  <div className="flex items-center gap-1 pl-1.5 border-l border-stone-800/80" title="Blocked tile (no further stacking)">
                                    <DominoTileView isFaceDown size="sm" orientation="vertical" />
                                  </div>
                                )}
                              </div>
                              <div className="text-right flex-shrink-0">
                                <span className="font-semibold text-stone-400 text-[10px] uppercase font-mono block">
                                  {slot?.isBlocked ? 'Retained Score' : 'Stacked Score'}
                                </span>
                                <strong className="text-amber-400 text-sm font-black font-mono block">+{score} PTS</strong>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : slot?.isBlocked ? (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2.5">
                            <DominoTileView isFaceDown size="sm" orientation="horizontal" />
                          </div>
                          <span className="font-extrabold text-stone-400 text-xs font-mono">
                            {slot?.lockedTile ? (
                              `[ ${slot.lockedTile.top === 0 ? 7 : slot.lockedTile.top} + ${slot.lockedTile.bottom === 0 ? 7 : slot.lockedTile.bottom} ] x 0 = `
                            ) : (
                              `[ 0 + 0 ] x 0 = `
                            )}
                            <strong className="text-rose-400 text-sm font-sans">0</strong>
                          </span>
                        </div>
                      ) : slot?.status === 'scored' && slot.lockedTile ? (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2.5">
                            <DominoTileView tile={slot.lockedTile} size="sm" orientation="horizontal" />
                          </div>
                          <span className="font-extrabold text-stone-300 text-xs font-mono">
                            [ {slot.lockedTile.top === 0 ? 7 : slot.lockedTile.top} + {slot.lockedTile.bottom === 0 ? 7 : slot.lockedTile.bottom} ] x {cat.multiplier} ={' '}
                            <strong className="text-emerald-400 text-sm font-sans">{score}</strong>
                          </span>
                        </div>
                      ) : (
                        <span className="text-stone-500 text-xs italic">
                          {isClickable ? 'Select category to score tile' : 'Unscored slot'}
                        </span>
                      )}
                    </div>

                    {/* Mini Inline Tile Selector */}
                    {isSelected && isClickable && candidateTiles.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 pt-2.5 border-t border-amber-400/40 bg-stone-950/95 -mx-3.5 -mb-3.5 p-3 rounded-b-xl flex flex-col gap-2 shadow-inner"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-extrabold text-amber-400 tracking-wide uppercase text-[10px]">
                            {isBusted ? 'Block Slot' : 'Available Tiles'}
                          </span>
                          <span className="text-[10px] text-stone-400 font-normal font-mono">
                            {candidateTiles.length} in hand
                          </span>
                        </div>

                        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin">
                          {candidateTiles.map((tile) => {
                            const isThisSelected = selectedTileToLock?.id === tile.id;
                            const tileVal = calculateTileScoringValue(tile);
                            const previewPts = isBusted ? 0 : tileVal * cat.multiplier;

                            return (
                              <button
                                key={tile.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onSelectTileToLock) {
                                    onSelectTileToLock(tile);
                                  }
                                  if (isBusted) {
                                    onConfirmBlock(cat.key, tile);
                                  } else {
                                    onConfirmLock(cat.key, tile);
                                  }
                                }}
                                className={`flex flex-col items-center gap-1 flex-shrink-0 transition-all cursor-pointer rounded-xl p-1.5 border ${
                                  isThisSelected
                                    ? 'border-amber-400 ring-2 ring-amber-400/70 bg-amber-400/20 scale-105 shadow-md shadow-amber-400/20'
                                    : 'border-stone-700 bg-stone-900 hover:border-amber-400/80 hover:bg-stone-850'
                                }`}
                              >
                                <DominoTileView
                                  tile={tile}
                                  size="xs"
                                  isSelected={isThisSelected}
                                />
                                <div
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-black font-mono leading-none ${
                                    isBusted
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  }`}
                                >
                                  +{previewPts} PTS
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
