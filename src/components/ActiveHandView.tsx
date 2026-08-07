import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DominoTileView } from './DominoTileView';
import { DominoTile, GamePhase } from '../types';
import { calculatePipTotal } from '../utils/dominoUtils';
import { Flame, Hand, Layers, AlertTriangle, Play, RotateCcw, Sparkles, X, Check } from 'lucide-react';

interface ActiveHandViewProps {
  hand: DominoTile[];
  boneyard: DominoTile[];
  discardPile?: DominoTile[];
  hasSalvagedInRound?: boolean;
  phase: GamePhase;
  onDrawTile: () => void;
  onStartRound: () => void;
  onInitiateDiscard?: () => void;
  onConfirmDiscard?: (tileIds: string[]) => void;
  onCancelDiscard?: () => void;
  selectedTileToLock: DominoTile | null;
  onSelectTileToLock?: (tile: DominoTile) => void;
  eligibleTileIds?: string[];
}

export const ActiveHandView: React.FC<ActiveHandViewProps> = ({
  hand,
  boneyard,
  discardPile = [],
  hasSalvagedInRound = false,
  phase,
  onDrawTile,
  onStartRound,
  onInitiateDiscard,
  onConfirmDiscard,
  onCancelDiscard,
  selectedTileToLock,
  onSelectTileToLock,
  eligibleTileIds = [],
}) => {
  const [discardSelection, setDiscardSelection] = useState<string[]>([]);
  const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);
  const [isWashPoolModalOpen, setIsWashPoolModalOpen] = useState(false);

  useEffect(() => {
    if (phase === 'discard_selection') {
      setDiscardSelection((prev) => {
        if (prev.length === 0) {
          const doubles = hand.filter((t) => t.top === t.bottom);
          if (doubles.length > 0) {
            const highestDouble = doubles.reduce((prev, current) =>
              prev.top > current.top ? prev : current
            );
            return [highestDouble.id];
          }
        }
        return prev;
      });
    } else {
      setDiscardSelection([]);
    }
  }, [phase, hand]);

  const toggleDiscardSelection = (id: string) => {
    const tile = hand.find((t) => t.id === id);
    const doubles = hand.filter((t) => t.top === t.bottom);

    // If it's the only double, it cannot be deselected
    if (tile && tile.top === tile.bottom && doubles.length === 1) {
      if (discardSelection.includes(id)) {
        return;
      }
    }

    setDiscardSelection((prev) =>
      prev.includes(id) ? prev.filter((tId) => tId !== id) : [...prev, id]
    );
  };

  const activePipTotal =
    phase === 'discard_selection'
      ? calculatePipTotal(hand.filter((t) => !discardSelection.includes(t.id)))
      : calculatePipTotal(hand);
  const isBusted = activePipTotal >= 22;
  const isTarget21 = activePipTotal === 21;
  const canDraw = phase === 'drawing' && boneyard.length > 0 && !isBusted;

  // Double tile discard check
  const hasDoubleInHand = hand.some((t) => t.top === t.bottom);
  const canDiscard =
    hand.length > 0 &&
    hasDoubleInHand &&
    boneyard.length > 0 &&
    (
      (phase === 'drawing' || phase === 'scoring_selection') ||
      (phase === 'busted_selection' && !hasSalvagedInRound)
    );

  // Boneyard stats
  const totalBoneyardPips = boneyard.reduce((sum, tile) => sum + tile.top + tile.bottom, 0);
  const avgPipsPerTile = boneyard.length > 0 ? (totalBoneyardPips / boneyard.length).toFixed(1) : '0.0';

  // Meter color logic
  const getMeterColor = () => {
    if (isBusted) return 'bg-rose-500 shadow-rose-500/50';
    if (isTarget21) return 'bg-amber-400 shadow-amber-400/80 animate-pulse';
    if (activePipTotal >= 18) return 'bg-orange-500 shadow-orange-500/50';
    if (activePipTotal >= 14) return 'bg-amber-500 shadow-amber-500/50';
    return 'bg-emerald-500 shadow-emerald-500/50';
  };

  const getMeterTextColor = () => {
    if (isBusted) return 'text-rose-400';
    if (isTarget21) return 'text-amber-300';
    if (activePipTotal >= 18) return 'text-orange-400';
    if (activePipTotal >= 14) return 'text-amber-400';
    return 'text-emerald-400';
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-xl backdrop-blur-md overflow-hidden">
      {/* Top Bar: Pip Total Gauge & Boneyard Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 border-b border-stone-800 pb-3">
        {/* Active Pip Total Indicator */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium">
              {phase === 'discard_selection' ? (
                <span className="text-purple-400 flex items-center gap-1"><RotateCcw className="w-3 h-3"/> Projected Pip Total</span>
              ) : (
                'Active Pip Total'
              )}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-3xl font-black font-mono ${getMeterTextColor()}`}>
                {activePipTotal}
              </span>
              <span className="text-stone-500 text-sm font-semibold">/ 21</span>
              {isTarget21 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/40 animate-bounce flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> BONEJACK!
                </span>
              )}
              {isBusted && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/40 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> BUSTED!
                </span>
              )}
            </div>
          </div>

          {/* Meter Bar */}
          <div className="flex-1 sm:w-36 h-3 bg-stone-950 rounded-full p-0.5 border border-stone-800 relative overflow-visible">
            {/* 21 mark indicator */}
            <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-amber-400/60 z-10" />

            <motion.div
              className={`h-full rounded-full ${getMeterColor()} ${
                isBusted ? 'relative z-20 shadow-lg shadow-rose-500/80' : ''
              }`}
              initial={{ width: '0%' }}
              animate={{
                width: isBusted
                  ? `${Math.max(108, Math.min((activePipTotal / 21) * 100, 135))}%`
                  : `${Math.min((activePipTotal / 21) * 100, 100)}%`,
              }}
              transition={isBusted ? { type: 'spring', stiffness: 260, damping: 12 } : { duration: 0.3 }}
            />
          </div>
        </div>

        {/* Boneyard Info & Statistics */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs text-stone-400 w-full sm:w-auto justify-between sm:justify-end flex-wrap">
          {discardPile.length > 0 && (
            <button
              onClick={() => setIsDiscardModalOpen(true)}
              className="flex items-center gap-1.5 bg-purple-950/80 hover:bg-purple-900 text-purple-300 px-3 py-1.5 rounded-lg border border-purple-800/80 transition-colors cursor-pointer"
              title="Tiles discarded this round (will return to wash pool after scoring)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
              <span>Set Aside: <strong className="text-purple-200">{discardPile.length}</strong></span>
            </button>
          )}
          <button
            onClick={() => setIsWashPoolModalOpen(true)}
            className="flex items-center gap-1.5 bg-stone-950 hover:bg-stone-900 px-3 py-1.5 rounded-lg border border-stone-800 transition-colors cursor-pointer"
            title="View remaining tiles in the wash pool (sorted)"
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Wash Pool: <strong className="text-stone-200">{boneyard.length}</strong></span>
          </button>
          <div
            className="flex items-center gap-1.5 bg-stone-950 px-3 py-1.5 rounded-lg border border-stone-800"
            title="Average pips per domino remaining in the boneyard"
          >
            <span className="text-stone-400">Avg Pips:</span>
            <strong className="text-amber-400 font-mono font-extrabold">{avgPipsPerTile}</strong>
          </div>
        </div>
      </div>

      {/* Drawn Tiles Container */}
      {phase === 'discard_selection' && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mb-3 bg-purple-950/40 border border-purple-800/60 rounded-xl py-2 px-3 text-sm">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-purple-400" />
            <span className="text-purple-200">
              Double is straight discard (-1 tile). Additional selected tiles are redrawn!
            </span>
          </div>
          <div className="flex gap-3 text-xs bg-purple-900/40 px-3 py-1.5 rounded-lg border border-purple-800/40">
            <span className="text-purple-300">
              Discarding: <strong className="text-purple-100 font-mono text-sm">{calculatePipTotal(hand.filter(t => discardSelection.includes(t.id)))} pips</strong>
            </span>
          </div>
        </div>
      )}
      <div className="min-h-[145px] bg-stone-950/60 rounded-xl p-3 border border-dashed border-stone-800 flex flex-col items-center justify-center relative overflow-visible mb-4">
        {phase === 'idle' && hand.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-stone-400 text-sm mb-3">
              Draw dominoes from the boneyard. Double-tap a category anytime to score!
            </p>
            <button
              onClick={onStartRound}
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-extrabold rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 mx-auto cursor-pointer"
            >
              <Play className="w-4 h-4 fill-stone-950" /> Draw First Tile
            </button>
          </div>
        ) : hand.length === 0 ? (
          <div className="text-stone-500 text-sm flex items-center gap-2">
            <Hand className="w-5 h-5 animate-pulse" />
            <span>Tap &quot;Draw Tile&quot; to begin your hand...</span>
          </div>
        ) : (
          <div className="w-full flex items-center justify-center py-2 overflow-visible">
            <div className={`flex ${phase === 'discard_selection' ? 'flex-wrap gap-2 max-w-[280px]' : 'flex-nowrap'} items-center justify-center py-2 px-2 transition-all duration-300`}>
              <AnimatePresence>
                {hand.map((tile, index) => {
                  const isSelected =
                    phase === 'discard_selection'
                      ? discardSelection.includes(tile.id)
                      : selectedTileToLock?.id === tile.id;
                      
                  const isEligible =
                    phase === 'discard_selection'
                      ? true
                      : eligibleTileIds.length === 0 || eligibleTileIds.includes(tile.id);

                  // Calculate true overlap offset (negative margin allows DOM elements to physically overlap)
                  const overlapOffset =
                    hand.length <= 4
                      ? 12
                      : Math.max(-28, 12 - (hand.length - 4) * 14);

                  return (
                    <DominoTileView
                      key={tile.id}
                      tile={tile}
                      size={phase === 'discard_selection' ? "sm" : "md"}
                      isSelected={isSelected}
                      selectionVariant={phase === 'discard_selection' ? 'purple' : 'amber'}
                      isEligible={isEligible}
                      style={phase === 'discard_selection' ? undefined : {
                        marginLeft: index > 0 ? `${overlapOffset}px` : '0px',
                        zIndex: isSelected ? 40 : index + 1,
                      }}
                      onClick={() => {
                        if (phase === 'discard_selection') {
                          toggleDiscardSelection(tile.id);
                        } else if (onSelectTileToLock) {
                          onSelectTileToLock(tile);
                        }
                      }}
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex flex-col gap-2.5">
        {phase === 'discard_selection' ? (
          <div className="flex flex-row gap-2.5">
            <button
              onClick={onCancelDiscard}
              className="flex-1 py-3 px-2 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 shadow-lg"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            
            <button
              onClick={() => onConfirmDiscard && onConfirmDiscard(discardSelection)}
              disabled={!discardSelection.some(id => {
                const t = hand.find(tile => tile.id === id);
                return t && t.top === t.bottom;
              })}
              className={`flex-1 py-3 px-2 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg ${
                discardSelection.some(id => {
                  const t = hand.find(tile => tile.id === id);
                  return t && t.top === t.bottom;
                })
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/40 ring-2 ring-purple-400/50'
                  : 'bg-stone-800/80 text-stone-500 border border-stone-800 cursor-not-allowed opacity-60'
              }`}
            >
              <Check className="w-4 h-4" />
              <div className="flex flex-col items-center leading-tight">
                <span>Confirm</span>
                <span className="text-[10px] font-normal opacity-80 text-center">
                  (Must include Double)
                </span>
              </div>
            </button>
          </div>
        ) : (
          <div className="flex flex-row gap-2.5">
            <button
              onClick={onInitiateDiscard}
              disabled={!canDiscard}
              title={
                phase === 'busted_selection' && hasSalvagedInRound
                  ? 'Already used salvage this round (max 1)'
                  : hasDoubleInHand
                  ? 'Select tiles to discard and redraw from boneyard'
                  : 'Requires a Double tile in hand to discard & redraw'
              }
              className={`flex-1 py-3 px-2 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg cursor-pointer ${
                canDiscard
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/40 ring-2 ring-purple-400/50 active:scale-95'
                  : 'bg-stone-800/80 text-stone-500 border border-stone-800 cursor-not-allowed opacity-60'
              }`}
            >
              <RotateCcw className={`w-4 h-4 ${canDiscard ? 'text-amber-300' : ''}`} />
              <div className="flex flex-col items-center leading-tight">
                <span className="flex items-center gap-1">
                  Discard
                  {canDiscard && <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                </span>
                {!hasDoubleInHand && hand.length > 0 && (
                  <span className="text-[10px] font-normal text-stone-400">Needs Double</span>
                )}
                {hasDoubleInHand && phase === 'busted_selection' && hasSalvagedInRound && (
                  <span className="text-[10px] font-normal text-stone-400">Salvage Used (Max 1)</span>
                )}
                {hasDoubleInHand && phase === 'busted_selection' && !hasSalvagedInRound && isBusted && (
                  <span className="text-[10px] font-bold text-amber-300">Salvage Bust!</span>
                )}
              </div>
            </button>

            <button
              onClick={onDrawTile}
              disabled={!canDraw}
              className={`flex-1 py-3 px-2 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg cursor-pointer ${
                canDraw
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 shadow-amber-500/20 active:scale-95'
                  : 'bg-stone-800 text-stone-500 opacity-60 cursor-not-allowed'
              }`}
            >
              <Layers className="w-4 h-4" />
              <div className="flex flex-col items-center leading-tight">
                <span>Draw Tile</span>
                <span className="text-[10px] font-normal opacity-80 text-center">
                  ({boneyard.length} left)
                </span>
              </div>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isWashPoolModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm"
              onClick={() => setIsWashPoolModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-stone-900 rounded-2xl shadow-2xl border border-stone-800 overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="flex items-center justify-between p-4 border-b border-stone-800 bg-stone-950/50">
                <div className="flex items-center gap-2 text-amber-400">
                  <Layers className="w-5 h-5" />
                  <h3 className="font-extrabold text-lg text-stone-200">Wash Pool</h3>
                </div>
                <button
                  onClick={() => setIsWashPoolModalOpen(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto">
                <p className="text-stone-400 text-sm mb-4">
                  Remaining tiles in the wash pool (sorted).
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[...boneyard]
                    .sort((a, b) => {
                      if (a.top === b.top) return b.bottom - a.bottom;
                      return b.top - a.top;
                    })
                    .map((tile) => (
                      <DominoTileView
                        key={tile.id}
                        tile={tile}
                        size="sm"
                        disabled
                      />
                    ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDiscardModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm"
              onClick={() => setIsDiscardModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-stone-900 rounded-2xl shadow-2xl border border-stone-800 overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="flex items-center justify-between p-4 border-b border-stone-800 bg-stone-950/50">
                <div className="flex items-center gap-2 text-purple-400">
                  <RotateCcw className="w-5 h-5" />
                  <h3 className="font-extrabold text-lg">Set Aside Tiles</h3>
                </div>
                <button
                  onClick={() => setIsDiscardModalOpen(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto">
                <p className="text-stone-400 text-sm mb-4">
                  These tiles were discarded this round. They will be returned facedown to the wash pool after this round is scored.
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {discardPile.map((tile) => (
                    <DominoTileView
                      key={tile.id}
                      tile={tile}
                      size="sm"
                      disabled
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
