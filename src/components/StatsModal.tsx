import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStats } from '../types';
import { BarChart3, X, Flame, Trophy, Award, RotateCcw, AlertTriangle } from 'lucide-react';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  onResetStats: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  onResetStats,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-stone-900 border border-stone-800 rounded-3xl p-6 max-w-md w-full shadow-2xl my-8 relative"
          >
          {/* Close Button */}
          <button
            onClick={() => {
              setShowConfirm(false);
              onClose();
            }}
            className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-100 rounded-full bg-stone-800/80 hover:bg-stone-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-stone-800">
            <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-stone-100 tracking-tight uppercase">
                Career Statistics
              </h2>
              <p className="text-stone-400 text-xs">Your Bonejack Domino Records</p>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-bold mb-1">
                <Trophy className="w-3.5 h-3.5" /> High Score
              </div>
              <span className="text-2xl font-black font-mono text-stone-100">
                {stats.highestScore}
              </span>
            </div>

            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-bold mb-1">
                <Flame className="w-3.5 h-3.5" /> Total Bonejacks
              </div>
              <span className="text-2xl font-black font-mono text-stone-100">
                {stats.totalBonejacks}
              </span>
            </div>

            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 text-center">
              <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs font-bold mb-1">
                <Award className="w-3.5 h-3.5" /> 200+ Runs
              </div>
              <span className="text-2xl font-black font-mono text-stone-100">
                {stats.winsCount}
              </span>
            </div>

            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 text-center">
              <div className="flex items-center justify-center gap-1 text-stone-400 text-xs font-bold mb-1">
                Games Played
              </div>
              <span className="text-2xl font-black font-mono text-stone-100">
                {stats.gamesPlayed}
              </span>
            </div>
          </div>

          {/* History Log */}
          <div className="mb-5">
            <h4 className="font-extrabold text-stone-300 text-xs uppercase tracking-wider mb-2">
              Recent Game History
            </h4>
            <div className="bg-stone-950 rounded-2xl border border-stone-800 max-h-40 overflow-y-auto p-2 space-y-1.5 text-xs">
              {stats.history.length === 0 ? (
                <p className="text-stone-500 text-center py-4 italic">No game history yet.</p>
              ) : (
                stats.history.slice(0, 8).map((game, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-xl bg-stone-900/60 border border-stone-800/80"
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-stone-200">{game.rank}</span>
                      <span className="text-[10px] text-stone-500">{game.date}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {game.bonejacks > 0 && (
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20 flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5" /> {game.bonejacks}
                        </span>
                      )}
                      <span className="font-mono font-black text-amber-400 text-sm">
                        {game.score} PTS
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer Reset Stats */}
          <div className="pt-3 border-t border-stone-800">
            {showConfirm ? (
              <div className="bg-rose-950/40 border border-rose-900/50 rounded-2xl p-3 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>Reset all career stats and history?</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onResetStats();
                      setShowConfirm(false);
                    }}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowConfirm(true)}
                  className="text-stone-500 hover:text-rose-400 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset History
                </button>

                <button
                  onClick={() => {
                    setShowConfirm(false);
                    onClose();
                  }}
                  className="px-5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-xl text-xs uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
};
