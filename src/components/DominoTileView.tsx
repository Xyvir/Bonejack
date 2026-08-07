import React from 'react';
import { motion } from 'motion/react';
import { DominoTile } from '../types';

interface DominoTileViewProps {
  tile?: DominoTile;
  isFaceDown?: boolean;
  orientation?: 'vertical' | 'horizontal';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isSelected?: boolean;
  selectionVariant?: 'amber' | 'purple';
  isEligible?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  badgeText?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const FishboneIcon: React.FC<{ className?: string; orientation?: 'vertical' | 'horizontal' }> = ({
  className = '',
  orientation = 'vertical',
}) => (
  <svg
    className={`${orientation === 'horizontal' ? '-rotate-90' : ''} ${className}`}
    viewBox="0 0 24 40"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Fish Head */}
    <path
      d="M 12 2 C 8 5.5, 4 8.5, 4 11.5 L 20 11.5 C 20 8.5, 16 5.5, 12 2 Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    {/* Eye Dot */}
    <circle cx="9" cy="7" r="1.4" fill="currentColor" stroke="none" />

    {/* Central Spine */}
    <path d="M 12 11.5 L 12 30.5" />

    {/* 3 Sets of Ribs (angled upwards toward head, spaced out) */}
    <path d="M 5 13.5 L 12 17.5 L 19 13.5" />
    <path d="M 4.5 19 L 12 23 L 19.5 19" />
    <path d="M 5 24.5 L 12 28.5 L 19 24.5" />

    {/* Tail Fin */}
    <path
      d="M 12 30.5 C 9.5 32, 5.5 34, 4 38.5 C 8 36, 10.5 34, 12 32.5 C 13.5 34, 16 36, 20 38.5 C 18.5 34, 14.5 32, 12 30.5 Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
  </svg>
);

export const DominoTileView: React.FC<DominoTileViewProps> = ({
  tile,
  isFaceDown = false,
  orientation = 'vertical',
  size = 'md',
  isSelected = false,
  selectionVariant = 'amber',
  isEligible = true,
  onClick,
  disabled = false,
  badgeText,
  className = '',
  style,
}) => {
  // Dimensions map
  const dimensions = {
    xs: orientation === 'vertical' ? 'w-8 h-16' : 'w-16 h-8',
    sm: orientation === 'vertical' ? 'w-10 h-20' : 'w-20 h-10',
    md: orientation === 'vertical' ? 'w-14 h-28' : 'w-28 h-14',
    lg: orientation === 'vertical' ? 'w-18 h-36' : 'w-36 h-18',
  };

  const pipSizes = {
    xs: 'w-1 h-1',
    sm: 'w-1.5 h-1.5',
    md: 'w-2.5 h-2.5',
    lg: 'w-3.5 h-3.5',
  };

  // Render pips for a single half (0-6)
  const renderPipHalf = (count: number) => {
    // 3x3 matrix indices
    // 0 1 2
    // 3 4 5
    // 6 7 8
    const pipPositions: Record<number, number[]> = {
      0: [],
      1: [4],
      2: [2, 6],
      3: [2, 4, 6],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };

    const activeIndices = pipPositions[count] || [];
    const isOdd = count % 2 !== 0;

    const pipColorStyle = isOdd
      ? 'bg-sky-400 border border-sky-300/50 shadow-sm shadow-sky-400/30'
      : 'bg-amber-300 border border-amber-200/50 shadow-sm shadow-amber-300/30';

    return (
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-1.5 gap-0.5 items-center justify-items-center">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="w-full h-full flex items-center justify-center">
            {activeIndices.includes(idx) ? (
              <div
                className={`${pipSizes[size]} rounded-full ${pipColorStyle}`}
              />
            ) : null}
          </div>
        ))}
      </div>
    );
  };

  if (isFaceDown) {
    return (
      <motion.div
        style={style}
        whileHover={onClick && !disabled ? { scale: 1.05, y: -2, zIndex: 50 } : {}}
        whileTap={onClick && !disabled ? { scale: 0.95 } : {}}
        onClick={disabled ? undefined : onClick}
        className={`relative ${dimensions[size]} shrink-0 rounded-xl bg-gradient-to-br from-amber-950 via-stone-900 to-amber-950 border-2 border-amber-600/40 shadow-lg cursor-pointer flex flex-col items-center justify-center overflow-hidden select-none ${
          disabled ? 'opacity-60 cursor-not-allowed' : ''
        } ${className}`}
      >
        {/* Face down wooden/felt textured design with tall fishbone icon */}
        <div className="absolute inset-1 rounded-lg border border-amber-500/25 bg-amber-950/40 flex items-center justify-center p-1 overflow-hidden">
          <FishboneIcon
            orientation={orientation}
            className="w-full h-full text-amber-400/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
          />
        </div>
      </motion.div>
    );
  }

  if (!tile) return null;

  return (
    <motion.div
      layout
      style={style}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      whileHover={onClick && !disabled ? { scale: 1.08, y: -8, zIndex: 50 } : {}}
      whileTap={onClick && !disabled ? { scale: 0.96 } : {}}
      onClick={disabled ? undefined : onClick}
      className={`relative ${dimensions[size]} shrink-0 rounded-xl bg-gradient-to-b from-stone-900 via-stone-850 to-stone-950 border-2 transition-all duration-200 shadow-md flex select-none overflow-hidden ${
        orientation === 'vertical' ? 'flex-col' : 'flex-row'
      } ${
        isSelected
          ? selectionVariant === 'purple'
            ? 'border-purple-500 ring-4 ring-purple-500/50 shadow-purple-500/20 scale-105 z-20'
            : 'border-amber-400 ring-4 ring-amber-400/50 shadow-amber-500/20 scale-105 z-20'
          : isEligible
          ? tile.top === tile.bottom
            ? 'border-purple-500/60 hover:border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.15)] hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]'
            : 'border-stone-700 hover:border-amber-400/80 hover:shadow-lg'
          : 'border-stone-800 opacity-40 grayscale'
      } ${disabled ? 'cursor-not-allowed' : onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Top / Left Half */}
      <div className="flex-1 flex items-center justify-center relative">
        {renderPipHalf(tile.top)}
      </div>

      {/* Divider Bar */}
      <div
        className={`${tile.top === tile.bottom ? 'bg-purple-500/70' : 'bg-stone-600'} shadow-sm ${
          orientation === 'vertical' ? 'h-0.5 w-full mx-auto my-0' : 'w-0.5 h-full my-auto mx-0'
        }`}
      />

      {/* Bottom / Right Half */}
      <div className="flex-1 flex items-center justify-center relative">
        {renderPipHalf(tile.bottom)}
      </div>

      {/* Badge text if any */}
      {badgeText && (
        <div className="absolute top-1 right-1 bg-amber-500 text-stone-950 font-extrabold text-[10px] px-1.5 py-0.5 rounded-full shadow-md z-10">
          {badgeText}
        </div>
      )}

      {/* Selected Indicator */}
      {isSelected && (
        <div 
          className={`absolute inset-0 rounded-lg border-2 pointer-events-none ${
            selectionVariant === 'purple' 
              ? 'border-purple-500 bg-purple-500/10' 
              : 'border-amber-400 bg-amber-400/10'
          }`} 
        />
      )}
    </motion.div>
  );
};
