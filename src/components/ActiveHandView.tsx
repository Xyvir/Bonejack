import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DominoTileView } from './DominoTileView';
import { DominoTile, GamePhase } from '../types';
import { calculatePipTotal } from '../utils/dominoUtils';
import { Flame, Hand, Layers, AlertTriangle, Play } from 'lucide-react';

interface ActiveHandViewProps {
  hand: DominoTile[];
  boneyard: DominoTile[];
  phase: GamePhase;
  onDrawTile: () => void;
  onStartRound: () => void;
  selectedTileToLock: DominoTile | null;
  onSelectTileToLock?: (tile: DominoTile) => void;
  eligibleTileIds?: string[];
}

export const ActiveHandView: React.FC<ActiveHandViewProps> = ({
  hand,
  boneyard,
  phase,
  onDrawTile,
  onStartRound,
  selectedTileToLock,
  onSelectTileToLock,
  eligibleTileIds = [],
}) => {
  const activePipTotal = calculatePipTotal(hand);
  const isBusted = activePipTotal >= 22;
  const isTarget21 = activePipTotal === 21;
  const canDraw = phase === 'drawing' && boneyard.length > 0 && !isBusted;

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
              Active Pip Total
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
          <div className="flex items-center gap-1.5 bg-stone-950 px-3 py-1.5 rounded-lg border border-stone-800">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Wash Pool: <strong className="text-stone-200">{boneyard.length}</strong></span>
          </div>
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
            <div className="flex flex-nowrap items-center justify-center py-2 px-2 transition-all duration-300">
              <AnimatePresence>
                {hand.map((tile, index) => {
                  const isSelected = selectedTileToLock?.id === tile.id;
                  const isEligible =
                    eligibleTileIds.length === 0 || eligibleTileIds.includes(tile.id);

                  // Calculate true overlap offset (negative margin allows DOM elements to physically overlap)
                  const overlapOffset =
                    hand.length <= 4
                      ? 12
                      : Math.max(-28, 12 - (hand.length - 4) * 14);

                  return (
                    <DominoTileView
                      key={tile.id}
                      tile={tile}
                      size="md"
                      isSelected={isSelected}
                      isEligible={isEligible}
                      style={{
                        marginLeft: index > 0 ? `${overlapOffset}px` : '0px',
                        zIndex: isSelected ? 40 : index + 1,
                      }}
                      onClick={() => {
                        if (onSelectTileToLock) {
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
      <div>
        <button
          onClick={onDrawTile}
          disabled={!canDraw}
          className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
            canDraw
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 shadow-amber-500/20 active:scale-95'
              : 'bg-stone-800 text-stone-500 opacity-60 cursor-not-allowed'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Draw Tile ({boneyard.length} remaining)</span>
        </button>
      </div>
    </div>
  );
};
