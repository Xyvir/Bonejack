import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, X, Flame, ShieldAlert, Award, HelpCircle } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-stone-900 border border-stone-800 rounded-3xl p-6 max-w-xl w-full shadow-2xl my-8 relative max-h-[90vh] flex flex-col"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-100 rounded-full bg-stone-800/80 hover:bg-stone-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-stone-800">
            <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-stone-100 tracking-tight uppercase">
                How To Play Bonejack
              </h2>
              <p className="text-stone-400 text-xs">Rules & Push-Your-Luck Strategy Guide</p>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto pr-1 space-y-4 text-xs text-stone-300 flex-1">
            {/* Core Loop */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
              <h3 className="font-extrabold text-amber-400 uppercase text-xs mb-2 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> 1. The Core Loop
              </h3>
              <ul className="space-y-1.5 list-disc list-inside text-stone-300">
                <li>
                  Draw dominoes one by one from the 28-tile double-six boneyard into your active pool.
                </li>
                <li>
                  Keep track of your <strong>Active Pip Total</strong> (sum of all pips on drawn tiles).
                </li>
                <li>
                  You may continue drawing as long as your total is <strong>21 or less</strong>.
                </li>
                <li>
                  If your Active Pip Total reaches <strong>22 or higher</strong>, you instantly <strong>BUST</strong>!
                </li>
              </ul>
            </div>

            {/* Scoring a Hand */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
              <h3 className="font-extrabold text-emerald-400 uppercase text-xs mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4" /> 2. Scoring a Hand
              </h3>
              <ul className="space-y-1.5 list-disc list-inside text-stone-300">
                <li>
                  When you stop drawing at 21 or less, declare any one valid category on your scorecard.
                </li>
                <li>
                  Choose <strong>exactly 1 tile</strong> from your hand to lock face-up into that category slot.
                </li>
                <li>
                  At game end, your score for that slot equals:{' '}
                  <strong className="text-amber-300 font-mono">Tile Value × Tier Multiplier</strong>.
                </li>
                <li>
                  <strong>Blank Tile Rule:</strong> Blank halves count as <strong>0 pips</strong> towards busting (easy to keep total low), but earn <strong>7 points each</strong> when scored (a double-blank is worth <strong>14 points</strong>!).
                </li>
                <li>
                  Unused drawn tiles return face-down to the wash pool for future rounds.
                </li>
              </ul>
            </div>

            {/* Busting */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
              <h3 className="font-extrabold text-rose-400 uppercase text-xs mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> 3. Busting (22+ Pips)
              </h3>
              <ul className="space-y-1.5 list-disc list-inside text-stone-300">
                <li>
                  If a drawn tile pushes your total to 22+, your run is dead.
                </li>
                <li>
                  Select 1 tile from your hand to place <strong>face-down</strong> over any open category slot.
                </li>
                <li>
                  That category scores <strong>0 points</strong> and permanently <strong>voids the Completion Bonus</strong> for that entire Tier!
                </li>
              </ul>
            </div>

            {/* Bonejack Special Rule */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
              <h3 className="font-extrabold text-amber-300 uppercase text-xs mb-2 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" /> 4. The Bonejack Stacking Rule
              </h3>
              <ul className="space-y-1.5 list-disc list-inside text-stone-300">
                <li>
                  If your Active Pip Total equals <strong>EXACTLY 21</strong>, you can score Bonejack!
                </li>
                <li>
                  Unlike standard slots, Bonejack is <strong>stackable</strong>: every time you hit 21, you can lock another tile onto the stack!
                </li>
                <li>
                  Each locked tile in the stack is multiplied by <strong>5x</strong> at game end.
                </li>
                <li>
                  If you bust, you can choose to sacrifice a face-down penalty tile onto the Bonejack stack to shut it down. Existing locked tiles retain their 5x points, but no more tiles can be stacked!
                </li>
              </ul>
            </div>
          </div>

          {/* Footer button */}
          <div className="mt-4 pt-3 border-t border-stone-800">
            <button
              onClick={onClose}
              className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black rounded-xl uppercase tracking-wider text-xs shadow-md transition-all cursor-pointer"
            >
              Got It, Let&apos;s Play!
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
